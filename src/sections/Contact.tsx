import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { Socials } from "../components/UI";
import { list } from "../locales";
export default function Contact() {
  const { t } = useTranslation();
  const [state, set] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (
      Object.entries(data).some(([k, v]) => k !== "site" && !String(v).trim())
    )
      return set("error");
    set("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.headers.get("content-type")?.includes("application/json"))
        return set("offline");
      const { state } = await res.json();
      if (res.status === 200 && state === "success") {
        form.reset();
        set("success");
      } else set(["pending", "offline"].includes(state) ? state : "error");
    } catch {
      set("error");
    }
  }
  return (
    <section id="contact" className="wrap pad split">
      <div>
        <small>{list("nav")[5]}</small>
        <h2>{t("together")}</h2>
        <p>{t("open")}</p>
        <Socials />
      </div>
      <form onSubmit={submit}>
        {list("fields").map((text, i) => (
          <label key={i}>
            {text}
            {i === 3 ? (
              <textarea name="message" required maxLength={4000} rows={5} />
            ) : (
              <input
                name={["name", "email", "subject"][i]}
                type={i === 1 ? "email" : "text"}
                required
                maxLength={[100, 254, 160][i]}
              />
            )}
          </label>
        ))}
        <input hidden name="site" tabIndex={-1} autoComplete="off" />
        <button className="btn primary" disabled={state === "sending"}>
          {t(state === "sending" ? "sending" : "send")}
          <ArrowUpRight />
        </button>
        <div role="status">{state && state !== "sending" && t(state)}</div>
      </form>
    </section>
  );
}
