import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleCheckBig, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { PortalFooter, PortalHeader } from "@/components/site/PortalHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getCurrentUser } from "@/lib/api/authFns";
import { uploadImageUrl } from "@/lib/api/cloudinaryFns";
import { submitNotice, startPayment, confirmPayment, getDraft, saveDraft, type PaymentProvider, type NoticePublic } from "@/lib/api/noticesFns";
import {
  CATEGORIES,
  INDIAN_STATES,
  PUBLISHER_TYPES,
  getCategory,
  type CategorySlug,
} from "@/lib/notices";
import {
  CUSTOM_CATEGORY,
  CUSTOM_OBJECTION_DAYS,
  OBJECTION_OPTIONS,
  categoryStepSchema,
  collectErrors,
  declarationSchema,
  detailsStepSchema,
  publisherStepSchema,
  subcategoryStepSchema,
  type FieldErrors,
} from "@/lib/post-notice";
import { subcategoriesForCategory } from "@/lib/notice-taxonomy";
import { openCashfreeCheckout } from "@/lib/cashfree-checkout";
import { addDays, formatIstLong, normalizeAddress, readableTextColor } from "@/lib/util";
import { cn } from "@/lib/utils";

const TITLE = "Post a legal public notice — Legal Notice Board";
const DESCRIPTION =
  "Submit a legal public notice for verification and permanent, searchable publication across India.";

export const Route = createFileRoute("/post-a-notice")({
  staticData: { sitemap: true },
  validateSearch: (s: Record<string, unknown>): { draft?: string } =>
    typeof s["draft"] === "string" && s["draft"] ? { draft: s["draft"] } : {},
  loaderDeps: ({ search }) => (search.draft ? { draft: search.draft } : {}),
  loader: async ({ deps }: { deps: { draft?: string } }) => {
    const user = await getCurrentUser();
    const draftNotice =
      user && deps.draft ? await getDraft({ data: { id: deps.draft } }) : null;
    return { user, draftNotice };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PostNotice,
});

const STEPS = ["Category", "Subcategory", "Notice", "Your details", "Review"] as const;

/** Soft paper tones offered for the notice title background. */
const TITLE_BACKGROUNDS = [
  "#fef3c7",
  "#dbeafe",
  "#dcfce7",
  "#fce7f3",
  "#ede9fe",
  "#fee2e2",
  "#e5e7eb",
];

type Draft = {
  category: string;
  customCategory: string;
  subcategory: string;
  customSubcategory: string;
  title: string;
  titleBackground: string;
  city: string;
  state: string;
  body: string;
  objectionDays: string;
  customObjectionDays: string;
  name: string;
  type: string;
  registration: string;
  phone: string;
  declaration: boolean;
  immutableAcknowledged: boolean;
  address: string;
  image: string | null;
};

const EMPTY: Draft = {
  category: "",
  customCategory: "",
  subcategory: "",
  customSubcategory: "",
  title: "",
  titleBackground: "",
  city: "",
  state: "",
  body: "",
  objectionDays: "14",
  customObjectionDays: "",
  name: "",
  type: "",
  registration: "",
  phone: "",
  declaration: false,
  immutableAcknowledged: false,
  address: "",
  image: null,
};

/** Rebuilds the form state from a saved draft. */
function draftFromNotice(n: NoticePublic & { phone?: string }): Draft {
  const categoryKnown = CATEGORIES.some((c) => c.slug === n.category);
  const objectionKnown = (OBJECTION_OPTIONS as readonly string[]).includes(
    String(n.objectionDays),
  );
  return {
    category: categoryKnown ? n.category : CUSTOM_CATEGORY,
    customCategory: categoryKnown ? "" : n.category,
    subcategory: n.subcategory,
    customSubcategory: "",
    title: n.title,
    titleBackground: n.titleBackground ?? "",
    city: n.city,
    state: n.state,
    body: n.body,
    objectionDays: objectionKnown ? String(n.objectionDays) : CUSTOM_OBJECTION_DAYS,
    customObjectionDays: objectionKnown ? "" : String(n.objectionDays || ""),
    name: n.publisherName,
    type: n.publisherType,
    registration: n.registration,
    phone: n.phone ?? "",
    declaration: false,
    immutableAcknowledged: false,
    address: n.publicAddress ?? "",
    image: n.imageUrl,
  };
}

function PostNotice() {
  const { user, draftNotice } = Route.useLoaderData();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [draftId, setDraftId] = useState<string | null>(draftNotice?.id ?? null);
  const [draft, setDraft] = useState<Draft>(() =>
    draftNotice ? draftFromNotice(draftNotice) : EMPTY,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<{
    id: string;
    reference: string;
    amount: number;
    liveAmount: number;
  } | null>(null);
  const [payBusy, setPayBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageName, setImageName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) {
    return (
      <Shell>
        <div className="mx-auto max-w-xl border border-foreground/80 bg-card px-6 py-12 text-center sm:px-10">
          <h1 className="text-3xl font-semibold">Log in to post a notice</h1>
          <p className="mt-3 text-muted-foreground">
            You need an account so your notice can be verified, paid for and published. Your login
            email becomes the public contact on the notice.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="rounded-sm">
              <Link to="/login" search={{ redirect: "/post-a-notice" }}>
                Log in
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-sm">
              <Link to="/signup" search={{ redirect: "/post-a-notice" }}>
                Create an account
              </Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => {
      const { [key]: _omit, ...rest } = e;
      return rest;
    });
  };

  const selectCategory = (value: string) => {
    setDraft((d) => ({ ...d, category: value, subcategory: "", customSubcategory: "" }));
    setErrors((e) => {
      const { category: _c, subcategory: _s, customSubcategory: _cs, ...rest } = e;
      return rest;
    });
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = (s: number) => {
    const schema = [
      categoryStepSchema,
      subcategoryStepSchema,
      detailsStepSchema,
      publisherStepSchema,
      declarationSchema,
    ][s];
    // The publisher step validates the login email, which is shown as text
    // rather than an input, so it isn't part of the draft.
    const value = s === 3 ? { ...draft, email: user?.email ?? "" } : draft;
    const result = schema!.safeParse(value);
    const errs = collectErrors(result);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = async () => {
    if (submitting) return;
    if (!validate(step)) return;
    if (step === STEPS.length - 1) {
      setSubmitting(true);
      try {
        const imageUrl = await uploadPendingImage();
        const res = await submitNotice({
          data: {
            category:
              draft.category === CUSTOM_CATEGORY
                ? draft.customCategory.trim()
                : draft.category,
            subcategory: effectiveSubcategory,
            title: draft.title,
            city: draft.city,
            state: draft.state,
            body: draft.body,
            objectionDays: objectionDaysValue,
            name: draft.name,
            type: draft.type,
            registration: draft.registration,
            phone: draft.phone,
            publicAddress: normalizeAddress(draft.address),
            imageUrl,
            titleBackground: draft.titleBackground || null,
            draftId: draftId ?? undefined,
          },
        });
        if (!res.needsPayment) {
          toast.success("Notice resubmitted for review. No new payment is needed.");
          navigate({ to: "/profile" });
          return;
        }
        setSubmitted(res);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Unable to submit the notice.");
      } finally {
        setSubmitting(false);
      }
    } else {
      setStep(step + 1);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const goToStep = (target: number) => {
    if (target >= step) return;
    setErrors({});
    setStep(target);
  };

  const saveDraftNow = async () => {
    try {
      const res = await saveDraft({
        data: {
          draftId: draftId ?? undefined,
          category:
            draft.category === CUSTOM_CATEGORY ? draft.customCategory.trim() : draft.category,
          subcategory: effectiveSubcategory,
          title: draft.title,
          city: draft.city,
          state: draft.state,
          body: draft.body,
          objectionDays: objectionDaysValue,
          name: draft.name,
          type: draft.type,
          registration: draft.registration,
          phone: draft.phone,
          publicAddress: normalizeAddress(draft.address),
          imageUrl: await uploadPendingImage(),
          titleBackground: draft.titleBackground || null,
        },
      });
      setDraftId(res.id);
      toast.success(
        draftId
          ? "Changes saved."
          : "Draft saved. You can edit or delete it from your profile.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the draft.");
    }
  };

  const payNow = async (provider: PaymentProvider) => {
    if (!submitted) return;
    setPayBusy(true);
    try {
      const order = await startPayment({ data: { noticeId: submitted.id, provider } });
      if (provider !== "stub") {
        if (order.paymentSessionId) {
          await openCashfreeCheckout(
            order.paymentSessionId,
            provider === "cashfree_prod" ? "production" : "sandbox",
          );
        } else {
          toast.error("Cashfree keys are not configured for this environment.");
        }
        return;
      }
      await confirmPayment({ data: { paymentId: order.paymentId, simulate: true } });
      toast.success("Stub payment recorded. Your notice is now in the approval queue.");
      navigate({ to: "/profile" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Payment could not be completed.");
    } finally {
      setPayBusy(false);
    }
  };

  const effectiveSubcategory =
    draft.category !== CUSTOM_CATEGORY && draft.subcategory.startsWith("Other")
      ? draft.customSubcategory.trim()
      : draft.subcategory.trim();
  const objectionDaysValue =
    draft.objectionDays === CUSTOM_OBJECTION_DAYS
      ? draft.customObjectionDays.trim()
      : draft.objectionDays;
  const objectionDaysNumber = /^\d+$/.test(objectionDaysValue) ? Number(objectionDaysValue) : 0;
  const objectionEndPreview = addDays(new Date(), objectionDaysNumber);

  async function onImagePicked(file: File | undefined) {
    if (!file) return;
    // Held locally; uploaded only when the notice is submitted or the draft saved,
    // so abandoned forms never leave orphaned images on Cloudinary.
    setImageFile(file);
    setImageName(file.name);
    setImagePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
  }

  async function uploadPendingImage(): Promise<string | null> {
    if (!imageFile) return draft.image;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read the file."));
        reader.readAsDataURL(imageFile);
      });
      const res = await uploadImageUrl({ data: { dataUrl, fileName: imageFile.name } });
      if (!res.url) {
        toast.info(
          "Image hosting isn't configured yet, so the notice will be saved without an image.",
        );
        return null;
      }
      setDraft((d) => ({ ...d, image: res.url }));
      setImageFile(null);
      setImagePreview((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return null;
      });
      toast.success("Image uploaded.");
      return res.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Image upload failed.");
      return null;
    }
  }

  if (submitted) {
    return (
      <Shell>
        <div className="mx-auto max-w-xl border border-foreground/80 bg-card px-6 py-12 text-center sm:px-10">
          <CircleCheckBig className="mx-auto h-12 w-12 text-seal" />
          <h1 className="mt-5 text-3xl font-semibold">Notice submitted</h1>
          <p className="mt-3 text-muted-foreground">Your reference number is</p>
          <p className="mt-1 font-mono text-xl">{submitted.reference}</p>
          <p className="mx-auto mt-6 max-w-md text-sm text-muted-foreground">
            Pay the publication fee of ₹{submitted.amount} to enter the approval queue. Once
            published, the notice is permanent and cannot be edited.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Button className="rounded-sm" disabled={payBusy} onClick={() => payNow("cashfree_test")}>
              {payBusy ? "Processing…" : `Pay ₹${submitted.amount} · Cashfree (test)`}
            </Button>
            <Button
              variant="outline"
              className="rounded-sm"
              disabled={payBusy}
              onClick={() => payNow("cashfree_prod")}
            >
              Pay ₹{submitted.liveAmount} · Cashfree (live)
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-sm"
              disabled={payBusy}
              onClick={() => payNow("stub")}
            >
              Stub payment — confirm and mark as paid
            </Button>
            <Button asChild variant="ghost" className="rounded-sm">
              <Link to="/profile">Pay later from my profile</Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl">
        <p className="smallcaps text-sm font-medium text-primary">Post a notice</p>
        <h1 className="mt-2 text-4xl font-semibold">Publish a legal public notice</h1>
        <p className="mt-2 text-muted-foreground">
          Four short steps. Your notice is verified before it joins the permanent public record.
        </p>

        {draftNotice?.status === "revision_requested" && (
          <p className="mt-4 border border-primary/30 bg-primary/5 p-4 text-sm">
            Revision requested
            {draftNotice.reason ? `: ${draftNotice.reason}` : "."} Make your changes and submit
            again — no new payment is needed.
          </p>
        )}

        {draftNotice?.status === "pending_payment" && (
          <p className="mt-4 border border-primary/30 bg-primary/5 p-4 text-sm">
            Editing notice {draftNotice.reference}. It stays awaiting payment until you pay the fee.
          </p>
        )}

        <p className="mt-4 border border-primary/30 bg-primary/5 p-4 text-sm">
          Once published, your notice cannot be edited or deleted. To correct or retract it, submit
          a new notice linked to the original notice ID from your profile.
        </p>

        <ol className="mt-8 grid grid-cols-5 border-y border-foreground/80">
          {STEPS.map((label, i) => {
            const reachable = i < step;
            const content = (
              <>
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs",
                    i < step && "border-seal bg-seal text-seal-foreground",
                    i === step && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </>
            );
            return (
              <li
                key={label}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 py-3 text-xs sm:text-sm",
                  i > 0 && "border-l border-border pl-3",
                  i === step ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {reachable ? (
                  <button
                    type="button"
                    onClick={() => goToStep(i)}
                    aria-label={`Go back to ${label}`}
                    className="flex items-center gap-2 text-left transition-colors hover:text-foreground"
                  >
                    {content}
                  </button>
                ) : (
                  <span className="flex items-center gap-2">{content}</span>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-8">
          {step === 0 && (
            <fieldset>
              <legend className="font-serif text-2xl font-semibold">
                What kind of notice is it?
              </legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {CATEGORIES.map((c) => {
                  const selected = draft.category === c.slug;
                  return (
                    <button
                      type="button"
                      key={c.slug}
                      onClick={() => selectCategory(c.slug)}
                      aria-pressed={selected}
                      className={cn(
                        "border bg-card p-4 text-left transition-colors",
                        selected
                          ? "border-primary ring-1 ring-primary"
                          : "border-border hover:border-foreground/50",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2 font-medium">
                        {c.name}
                        {selected && <Check className="h-4 w-4 text-primary" />}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {c.description}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    update("category", CUSTOM_CATEGORY);
                    update("subcategory", "");
                  }}
                  aria-pressed={draft.category === CUSTOM_CATEGORY}
                  className={cn(
                    "border bg-card p-4 text-left transition-colors",
                    draft.category === CUSTOM_CATEGORY
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-foreground/50",
                  )}
                >
                  <span className="flex items-center justify-between gap-2 font-medium">
                    Other — write your own
                    {draft.category === CUSTOM_CATEGORY && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Cannot find a matching type? Describe it in your own words.
                  </span>
                </button>
              </div>
              {draft.category === CUSTOM_CATEGORY && (
                <div className="mt-5 max-w-xl">
                  <Field
                    id="customCategory"
                    label="Type of notice"
                    error={errors["customCategory"]}
                    hint="3 to 80 characters. This is the heading readers will see."
                  >
                    <Input
                      id="customCategory"
                      value={draft.customCategory}
                      maxLength={80}
                      onChange={(e) => update("customCategory", e.target.value)}
                      placeholder="e.g. Public caution notice about a land boundary"
                    />
                  </Field>
                </div>
              )}
              <FieldError msg={errors["category"]} />
            </fieldset>
          )}

          {step === 1 && (
            <fieldset>
              <p className="smallcaps text-xs text-muted-foreground">
                {draft.category === CUSTOM_CATEGORY
                  ? draft.customCategory.trim()
                  : getCategory(draft.category as CategorySlug).name}
              </p>
              <legend className="mt-1 font-serif text-2xl font-semibold">
                Choose a subcategory
              </legend>
              {draft.category === CUSTOM_CATEGORY ? (
                <div className="mt-5 max-w-xl">
                  <Field
                    id="subcategory"
                    label="Subcategory (optional)"
                    error={errors["subcategory"]}
                    hint="Leave empty if your custom type is enough."
                  >
                    <Input
                      id="subcategory"
                      value={draft.subcategory}
                      maxLength={120}
                      onChange={(e) => update("subcategory", e.target.value)}
                      placeholder="e.g. Boundary dispute caution"
                    />
                  </Field>
                </div>
              ) : (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {subcategoriesForCategory(draft.category).map((s) => {
                    const selected = draft.subcategory === s;
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => {
                          update("subcategory", s);
                          update("customSubcategory", "");
                        }}
                        aria-pressed={selected}
                        className={cn(
                          "flex items-center justify-between gap-2 border bg-card p-3 text-left text-sm transition-colors",
                          selected
                            ? "border-primary ring-1 ring-primary"
                            : "border-border hover:border-foreground/50",
                        )}
                      >
                        {s}
                        {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                      </button>
                    );
                  })}
                </div>
              )}
              {draft.category !== CUSTOM_CATEGORY &&
                draft.subcategory.startsWith("Other") && (
                  <div className="mt-5 max-w-xl">
                    <Field
                      id="customSubcategory"
                      label="Write your own subcategory"
                      error={errors["customSubcategory"]}
                      hint="3 to 120 characters."
                    >
                      <Input
                        id="customSubcategory"
                        value={draft.customSubcategory}
                        maxLength={120}
                        onChange={(e) => update("customSubcategory", e.target.value)}
                        placeholder="Describe the subcategory in your own words"
                      />
                    </Field>
                  </div>
                )}
              <FieldError msg={errors["subcategory"]} />
            </fieldset>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-semibold">The notice</h2>
              <Field
                id="title"
                label="Title"
                error={errors["title"]}
                hint="A short heading readers will see in search results."
              >
                <Input
                  id="title"
                  value={draft.title}
                  maxLength={150}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="e.g. Title investigation — Flat No. 702, Tower B, Varthur, Bengaluru"
                />
              </Field>
              <Field
                id="titleBackground"
                label="Title background (optional)"
                hint="A colour behind the title on the published notice."
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={!draft.titleBackground}
                    onClick={() => update("titleBackground", "")}
                    className={cn(
                      "border px-3 py-1.5 text-xs",
                      !draft.titleBackground ? "border-primary ring-1 ring-primary" : "border-border",
                    )}
                  >
                    None
                  </button>
                  {TITLE_BACKGROUNDS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Title background ${color}`}
                      aria-pressed={draft.titleBackground === color}
                      onClick={() => update("titleBackground", color)}
                      className={cn(
                        "h-8 w-8 border border-border",
                        draft.titleBackground === color && "ring-2 ring-primary",
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom title background colour"
                    value={draft.titleBackground || "#fef3c7"}
                    onChange={(e) => update("titleBackground", e.target.value)}
                    className="h-8 w-10 cursor-pointer border border-border bg-transparent p-0.5"
                  />
                  {draft.titleBackground && (
                    <span className="font-mono text-xs text-muted-foreground">
                      {draft.titleBackground}
                    </span>
                  )}
                </div>
                {draft.titleBackground && (
                  <p className="mt-3 text-sm">
                    Preview:{" "}
                    <span
                      className="px-2 py-0.5"
                      style={{
                        backgroundColor: draft.titleBackground,
                        color: readableTextColor(draft.titleBackground),
                      }}
                    >
                      {draft.title || "Your notice title"}
                    </span>
                  </p>
                )}
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="state" label="State / Union Territory" error={errors["state"]}>
                  <Select value={draft.state} onValueChange={(v) => update("state", v)}>
                    <SelectTrigger id="state" className="w-full">
                      <SelectValue placeholder="Choose a state" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="city" label="City or town" error={errors["city"]}>
                  <Input
                    id="city"
                    value={draft.city}
                    maxLength={60}
                    onChange={(e) => update("city", e.target.value)}
                  />
                </Field>
              </div>
              <Field
                id="body"
                label="Full text of the notice"
                error={errors["body"]}
                hint={`${draft.body.trim().length} / 5,000 characters`}
              >
                <Textarea
                  id="body"
                  rows={10}
                  maxLength={5000}
                  value={draft.body}
                  onChange={(e) => update("body", e.target.value)}
                  className="font-serif text-base leading-relaxed"
                  placeholder="NOTICE is hereby given that…"
                />
              </Field>
              <Field
                id="objectionDays"
                label="Period for objections or claims"
                error={errors["objectionDays"]}
                hint={
                  objectionDaysNumber === 0
                    ? undefined
                    : `If published today, objections would close on ${formatIstLong(objectionEndPreview)}. The final date is fixed when the notice is published.`
                }
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                  <Select
                    value={draft.objectionDays}
                    onValueChange={(v) => update("objectionDays", v)}
                  >
                    <SelectTrigger id="objectionDays" className="w-full sm:w-64">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OBJECTION_OPTIONS.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d === "0" ? "Not applicable" : `${d} days from publication`}
                        </SelectItem>
                      ))}
                      <SelectItem value={CUSTOM_OBJECTION_DAYS}>
                        Custom number of days…
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {draft.objectionDays === CUSTOM_OBJECTION_DAYS && (
                    <div className="w-full sm:w-48">
                      <Input
                        id="customObjectionDays"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        value={draft.customObjectionDays}
                        onChange={(e) => update("customObjectionDays", e.target.value)}
                        placeholder="e.g. 45"
                        aria-label="Custom number of days"
                      />
                      <FieldError msg={errors["customObjectionDays"]} />
                    </div>
                  )}
                </div>
              </Field>
              <Field
                id="image"
                label="Supporting image (optional)"
                hint="Uploaded to image hosting; shown on the public notice page. Adds ₹200 to the fee."
              >
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="image"
                    className="inline-flex cursor-pointer items-center gap-2 border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <Upload className="h-4 w-4" />
                    Choose image
                  </label>
                  <span className="text-xs text-muted-foreground">
                    {imageName || "No file chosen"}
                  </span>
                  <input
                    ref={fileRef}
                    id="image"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      setImageName(e.target.files?.[0]?.name ?? "");
                      onImagePicked(e.target.files?.[0]);
                    }}
                  />
                </div>
              </Field>
              {(imagePreview ?? draft.image) && (
                <img
                  src={imagePreview ?? draft.image ?? undefined}
                  alt="Attached to this notice"
                  className="max-h-40 border"
                />
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-semibold">Who is publishing this notice?</h2>
              <Field id="type" label="Publishing as" error={errors["type"]}>
                <Select value={draft.type} onValueChange={(v) => update("type", v)}>
                  <SelectTrigger id="type" className="w-full sm:w-72">
                    <SelectValue placeholder="Choose one" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PUBLISHER_TYPES).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field
                id="name"
                label={
                  draft.type === "company" || draft.type === "institution"
                    ? "Name of organisation"
                    : "Full name"
                }
                error={errors["name"]}
              >
                <Input
                  id="name"
                  value={draft.name}
                  maxLength={100}
                  onChange={(e) => update("name", e.target.value)}
                />
              </Field>
              {(draft.type === "advocate" ||
                draft.type === "company" ||
                draft.type === "institution") && (
                <Field
                  id="registration"
                  label={
                    draft.type === "advocate"
                      ? "Bar Council enrolment number"
                      : draft.type === "company"
                        ? "CIN or LLPIN"
                        : "Registration or licence number (optional)"
                  }
                  error={errors["registration"]}
                  hint="Used only to verify who is publishing."
                >
                  <Input
                    id="registration"
                    value={draft.registration}
                    maxLength={50}
                    onChange={(e) => update("registration", e.target.value)}
                    className="font-mono"
                  />
                </Field>
              )}
              <p className="border border-primary/30 bg-primary/5 p-4 text-sm">
                <strong>The email you logged in with ({user.email}) will be publicly visible on
                this published notice</strong>{" "}
                as the way for readers to reach you. You may optionally add a postal address below;
                it will also be public. Nothing else from your account is shared.
              </p>
              <Field
                id="address"
                label="Postal contact address (optional)"
                hint="Include only if you want this address to be public on your notice."
              >
                <Textarea
                  id="address"
                  maxLength={300}
                  value={draft.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="phone"
                  label="Mobile number (for verification only, never shown)"
                  error={errors["phone"]}
                >
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    value={draft.phone}
                    maxLength={16}
                    placeholder="98765 43210"
                    onChange={(e) => update("phone", e.target.value)}
                  />
                </Field>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-semibold">Review your notice</h2>
              <p className="mt-1 text-sm">
                Publication fee: <strong>₹100 per notice</strong>, plus ₹200 if you attach an image. Paid in test mode.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                This is how your notice will appear on the record.
              </p>
              <article className="mt-5 border border-foreground/80 bg-card px-6 py-8 sm:px-10">
                <span className="smallcaps inline-flex rounded-sm border border-primary/30 bg-primary/5 px-2 py-0.5 text-xs font-medium text-primary">
                  {draft.category === CUSTOM_CATEGORY
                    ? draft.customCategory.trim()
                    : getCategory(draft.category as CategorySlug).name}
                </span>
                {effectiveSubcategory && (
                  <p className="mt-2 text-center text-sm text-muted-foreground">
                    {effectiveSubcategory}
                  </p>
                )}
                <h3
                  className="mt-4 break-words text-center text-2xl font-semibold"
                  style={
                    draft.titleBackground
                      ? {
                          backgroundColor: draft.titleBackground,
                          color: readableTextColor(draft.titleBackground),
                        }
                      : undefined
                  }
                >
                  {draft.title}
                </h3>
                <div className="rule-double mx-auto mt-4 max-w-[10rem]" />
                <p className="mt-6 whitespace-pre-line break-words font-serif text-lg leading-relaxed">
                  {draft.body}
                </p>
                <div className="mt-8 text-right text-sm">
                  <p className="font-serif text-base font-semibold">{draft.name}</p>
                  <p className="text-muted-foreground">
                    {PUBLISHER_TYPES[draft.type as keyof typeof PUBLISHER_TYPES]}
                    {draft.registration && ` · ${draft.registration}`}
                  </p>
                  <p className="text-muted-foreground">
                    {draft.city}, {draft.state}
                  </p>
                  <p className="text-muted-foreground">Contact: {user.email}</p>
                  {draft.address && <p className="text-muted-foreground">{draft.address}</p>}
                </div>
              </article>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                <Summary
                  label="Objection period"
                  value={
                    objectionDaysNumber === 0
                      ? "Not applicable"
                      : `${objectionDaysValue} days — closes ${formatIstLong(objectionEndPreview)} if published today`
                  }
                />
                <Summary label="Public contact email" value={user.email} />
                <Summary label="Public address" value={draft.address || "Not provided"} />
              </dl>
              <div className="mt-6 flex items-start gap-3 border border-border bg-secondary p-4">
                <Checkbox
                  id="declaration"
                  checked={draft.declaration}
                  onCheckedChange={(v) => update("declaration", v === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="declaration" className="text-sm font-normal leading-relaxed">
                  I declare that the information in this notice is true, that I am authorised to
                  publish it, and that I understand my login email ({user.email}) will be publicly
                  and permanently visible as the contact for this notice, along with any postal
                  address I have provided.
                </Label>
              </div>
              <FieldError msg={errors["declaration"]} />
              <div className="mt-4 flex items-start gap-3 border border-primary/30 bg-primary/5 p-4">
                <Checkbox
                  id="immutableAcknowledged"
                  checked={draft.immutableAcknowledged}
                  onCheckedChange={(v) => update("immutableAcknowledged", v === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="immutableAcknowledged"
                  className="text-sm font-normal leading-relaxed"
                >
                  I understand that once published, this notice cannot be edited or deleted. Any
                  correction or retraction requires a new notice linking to its original ID.
                </Label>
              </div>
              <FieldError msg={errors["immutableAcknowledged"]} />
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button variant="ghost" onClick={back}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            )}
            <Button variant="outline" onClick={saveDraftNow}>
              Save draft
            </Button>
          </div>
          <Button onClick={next} size="lg" className="rounded-sm" disabled={submitting}>
            {step === STEPS.length - 1
              ? submitting
                ? "Submitting…"
                : "Submit for verification"
              : "Continue"}
            {step < STEPS.length - 1 && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <PortalHeader showPostButton={false} />
      <main className="px-4 py-12">{children}</main>
      <PortalFooter />
    </div>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <FieldError msg={error} />
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

function FieldError({ msg }: { msg?: string | undefined }) {
  if (!msg) return null;
  return (
    <p role="alert" className="mt-1.5 text-sm text-destructive">
      {msg}
    </p>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card p-3">
      <dt className="smallcaps text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words">{value}</dd>
    </div>
  );
}
