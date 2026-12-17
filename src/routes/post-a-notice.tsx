import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleCheckBig } from "lucide-react";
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
import { getCurrentUser } from "@/lib/server/authFns";
import { uploadImageUrl } from "@/lib/server/cloudinaryFns";
import { submitNotice, startPayment, confirmPayment } from "@/lib/server/noticesFns";
import {
  CATEGORIES,
  INDIAN_STATES,
  PUBLISHER_TYPES,
  getCategory,
  type CategorySlug,
} from "@/lib/notices";
import {
  OBJECTION_OPTIONS,
  categoryStepSchema,
  collectErrors,
  declarationSchema,
  detailsStepSchema,
  publisherStepSchema,
  type FieldErrors,
} from "@/lib/post-notice";
import { addDays, formatIstLong } from "@/lib/server/util";
import { cn } from "@/lib/utils";

const TITLE = "Post a legal public notice — Legal Notice Board";
const DESCRIPTION =
  "Submit a legal public notice for verification and permanent, searchable publication across India.";

export const Route = createFileRoute("/post-a-notice")({
  staticData: { sitemap: true },
  loader: async () => {
    const user = await getCurrentUser();
    return { user };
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

const STEPS = ["Category", "Notice", "Your details", "Review"] as const;

type Draft = {
  category: string;
  title: string;
  city: string;
  state: string;
  body: string;
  objectionDays: string;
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
  title: "",
  city: "",
  state: "",
  body: "",
  objectionDays: "14",
  name: "",
  type: "",
  registration: "",
  phone: "",
  declaration: false,
  immutableAcknowledged: false,
  address: "",
  image: null,
};

function PostNotice() {
  const { user } = Route.useLoaderData();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<{ id: string; reference: string } | null>(null);
  const [payBusy, setPayBusy] = useState(false);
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

  const validate = (s: number) => {
    const schema = [categoryStepSchema, detailsStepSchema, publisherStepSchema, declarationSchema][
      s
    ];
    const result = schema!.safeParse(draft);
    const errs = collectErrors(result);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = async () => {
    if (!validate(step)) return;
    if (step === STEPS.length - 1) {
      try {
        const res = await submitNotice({
          data: {
            category: draft.category,
            title: draft.title,
            city: draft.city,
            state: draft.state,
            body: draft.body,
            objectionDays: draft.objectionDays,
            name: draft.name,
            type: draft.type,
            registration: draft.registration,
            phone: draft.phone,
            publicAddress: draft.address,
            imageUrl: draft.image,
          },
        });
        setSubmitted(res);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Unable to submit the notice.");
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

  const payNow = async (simulate: boolean) => {
    if (!submitted) return;
    setPayBusy(true);
    try {
      const order = await startPayment({ data: { noticeId: submitted.id } });
      if (order.mode === "cashfree" && order.paymentSessionId) {
        // Real Cashfree test checkout would be opened here with the payment
        // session id; the sandbox is not reachable without merchant keys.
        toast.info(
          "Cashfree test order created. Complete it in the Cashfree test checkout, then confirm from your profile.",
        );
      } else {
        await confirmPayment({ data: { paymentId: order.paymentId, simulate: true } });
        toast.success("Test payment recorded. Your notice is now in the approval queue.");
      }
      navigate({ to: "/profile" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Payment could not be completed.");
    } finally {
      setPayBusy(false);
    }
  };

  const objectionEndPreview = addDays(new Date(), Number(draft.objectionDays));

  async function onImagePicked(file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read the file."));
        reader.readAsDataURL(file);
      });
      const res = await uploadImageUrl({ data: { dataUrl, fileName: file.name } });
      if (res.url) {
        update("image", res.url);
        toast.success("Image uploaded.");
      } else {
        toast.info(
          "Image hosting isn't configured yet, so the notice will be saved without an image.",
        );
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Image upload failed.");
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
            Pay the publication fee of ₹100 (test mode) to enter the approval queue. Once published,
            the notice is permanent and cannot be edited.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button className="rounded-sm" disabled={payBusy} onClick={() => payNow(true)}>
              {payBusy ? "Processing…" : "Pay ₹100 (test mode)"}
            </Button>
            <Button asChild variant="outline" className="rounded-sm">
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

        <p className="mt-4 border border-primary/30 bg-primary/5 p-4 text-sm">
          Once published, your notice cannot be edited or deleted. To correct or retract it, submit
          a new notice linked to the original notice ID from your profile.
        </p>

        <ol className="mt-8 grid grid-cols-4 border-y border-foreground/80">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 py-3 text-xs sm:text-sm",
                i > 0 && "border-l border-border pl-3",
                i === step ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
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
            </li>
          ))}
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
                      onClick={() => update("category", c.slug)}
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
              </div>
              <FieldError msg={errors["category"]} />
            </fieldset>
          )}

          {step === 1 && (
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
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="city" label="City or town" error={errors["city"]}>
                  <Input
                    id="city"
                    value={draft.city}
                    maxLength={60}
                    onChange={(e) => update("city", e.target.value)}
                  />
                </Field>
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
                  draft.objectionDays === "0"
                    ? undefined
                    : `If published today, objections would close on ${formatIstLong(objectionEndPreview)}. The final date is fixed when the notice is published.`
                }
              >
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
                  </SelectContent>
                </Select>
              </Field>
              <Field
                id="image"
                label="Supporting image (optional)"
                hint="Uploaded to image hosting; shown on the public notice page."
              >
                <input
                  ref={fileRef}
                  id="image"
                  type="file"
                  accept="image/*"
                  className="block text-sm"
                  onChange={(e) => onImagePicked(e.target.files?.[0])}
                />
              </Field>
              {draft.image && (
                <img src={draft.image} alt="Attached to this notice" className="max-h-40 border" />
              )}
            </div>
          )}

          {step === 2 && (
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

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-semibold">Review your notice</h2>
              <p className="mt-1 text-sm">
                Publication fee: <strong>₹100 per notice</strong>, paid in test mode.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                This is how your notice will appear on the record.
              </p>
              <article className="mt-5 border border-foreground/80 bg-card px-6 py-8 sm:px-10">
                <span className="smallcaps inline-flex rounded-sm border border-primary/30 bg-primary/5 px-2 py-0.5 text-xs font-medium text-primary">
                  {getCategory(draft.category as CategorySlug).name}
                </span>
                <h3 className="mt-4 text-center text-2xl font-semibold">{draft.title}</h3>
                <div className="rule-double mx-auto mt-4 max-w-[10rem]" />
                <p className="mt-6 whitespace-pre-line font-serif text-lg leading-relaxed">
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
                    draft.objectionDays === "0"
                      ? "Not applicable"
                      : `${draft.objectionDays} days — closes ${formatIstLong(objectionEndPreview)} if published today`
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

        <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
          {step > 0 ? (
            <Button variant="ghost" onClick={back}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={next} size="lg" className="rounded-sm">
            {step === STEPS.length - 1 ? "Submit for verification" : "Continue"}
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
      <PortalHeader />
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
  hint?: string;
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
