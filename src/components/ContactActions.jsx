import { MessageCircle, Phone } from "lucide-react";
import { cleanDigits, resolveContacts } from "../utils/contacts";

export default function ContactActions({
  data,
  compact = false,
  emptyText = "No contact available",
  className = "",
}) {
  const contacts = resolveContacts(data);

  if (contacts.length === 0) {
    if (!emptyText) {
      return null;
    }

    return (
      <span className={`${compact ? "text-xs" : "text-sm"} text-slate-600`}>
        {emptyText}
      </span>
    );
  }

  const buttonClasses = compact
    ? "gap-1 rounded-lg px-2.5 py-1.5 text-[10px]"
    : "gap-1.5 rounded-lg px-3 py-1.5 text-[11px]";

  const iconSize = compact ? 10 : 11;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {contacts.map((contact, index) => (
        <div
          key={`${contact.number || "contact"}-${index}`}
          className="flex flex-wrap items-center gap-1.5"
        >
          {contact.international_number && (
            <span
              className={`font-mono ${
                compact ? "text-[10px]" : "text-[11px]"
              } text-slate-400`}
            >
              {contact.international_number}
            </span>
          )}

          <a
            href={contact.call_link || `tel:${contact.number}`}
            title={`Call ${contact.international_number || contact.number}`}
            className={`inline-flex items-center border border-slate-700 bg-slate-800/70 font-semibold text-slate-300 transition hover:border-slate-600 hover:bg-slate-700 hover:text-white ${buttonClasses}`}
          >
            <Phone size={iconSize} />
            Call
          </a>

          <a
            href={
              contact.whatsapp_link ||
              `https://wa.me/${cleanDigits(contact.number)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            title={`WhatsApp ${
              contact.international_number || contact.number
            }`}
            className={`inline-flex items-center border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-400 transition hover:border-emerald-500/30 hover:bg-emerald-500/20 ${buttonClasses}`}
          >
            <MessageCircle size={iconSize} />
            WhatsApp
          </a>
        </div>
      ))}
    </div>
  );
}
