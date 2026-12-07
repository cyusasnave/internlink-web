"use client";

import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { PublicLayout } from "@/components/site";
import { ICON } from "@/components/ui";

/** The project's Human-Centred Design story: who it is for, the process, and where each principle shows in the app. */
export default function About() {
  const { t } = useI18n();

  const process = [
    { title: t("Understand the context of use"), text: t("Who uses InternLink, for what, and where: School of ICT students on their phones, company recruiters at a desk, and the internship office.") },
    { title: t("Specify what people need"), text: t("Apply to many companies without retyping, see every status, and let the office verify companies and follow placements.") },
    { title: t("Design solutions"), text: t("A shared design system, plain words, pick lists instead of typing, one profile that goes with every application.") },
    { title: t("Evaluate with people, then repeat"), text: t("Test each screen with students, companies and the office, fix what slows them down, and test again.") },
  ];

  const principles: [string, string][] = [
    [t("Visibility of system status"), t("A status tracker on every application, live notifications, \"Saved\" while you type, and an offline notice.")],
    [t("Match with the real world"), t("Plain words students and recruiters use, Rwandan districts, amounts in RWF, English and French.")],
    [t("User control and freedom"), t("Undo after removing, withdrawing or deleting; Back links on every detail page.")],
    [t("Consistency and standards"), t("One design system, the same name for an action through the whole flow, the same Help link on every screen.")],
    [t("Error prevention"), t("Pick lists, checks as you type, a warning before leaving unsaved changes, confirmation on the page instead of pop-ups.")],
    [t("Recognition rather than recall"), t("Skills, districts and departments are chosen from lists; your profile fills every application.")],
    [t("Flexibility and efficiency"), t("Send many applications at once, filters and search, keyboard support.")],
    [t("Aesthetic and minimalist design"), t("One main action per screen, at most four colours, menus of seven items or fewer.")],
    [t("Help people recover from errors"), t("Messages say what went wrong and how to fix it, for example: Student numbers have 9 digits. You typed 8.")],
    [t("Help and documentation"), t("Hints under fields, a Help link to the internship office, and a read-aloud audio guide.")],
  ];

  const access = [
    t("Text contrast of at least 4.5:1 and body text of 16 px or more"),
    t("Touch targets of at least 44 × 44 px and visible keyboard focus"),
    t("Status shown with an icon and a word, never by colour alone"),
    t("A bottom tab bar within thumb reach on phones"),
    t("Light pages that work on slow or expensive mobile data"),
    t("Reduced motion respected; works at 200% zoom"),
  ];

  return (
    <PublicLayout>
      <section className="lp-section" style={{ paddingTop: 72 }}>
        <div className="ui-wrap flex flex-col gap-16">
          <header className="flex flex-col gap-4 max-w-[760px]">
            <span className="ui-tag">{t("Human-Centred Design course")}</span>
            <h1 className="ui-display-l">{t("How we designed UR InternLink")}</h1>
            <p className="ui-body-l ui-soft">
              {t("UR InternLink is a project for the Human-Centred Design course at the School of ICT, University of Rwanda. We followed the human-centred design process of ISO 9241-210: start from the people who will use the system, involve them, evaluate with them, and improve in cycles.")}
            </p>
          </header>

          <section className="flex flex-col gap-6" aria-labelledby="process">
            <h2 id="process" className="ui-heading-l">
              {t("The process")}
            </h2>
            <ol className="lp-steps" style={{ marginTop: 0 }}>
              {process.map((p, i) => (
                <li key={p.title} className="lp-step">
                  <span className="lp-step-num">{i + 1}</span>
                  <span className="ui-heading-s">{p.title}</span>
                  <span className="ui-soft">{p.text}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-6" aria-labelledby="principles">
            <h2 id="principles" className="ui-heading-l">
              {t("Usability principles in the app")}
            </h2>
            <p className="ui-soft max-w-prose">{t("Nielsen's ten usability heuristics, and where each one shows up.")}</p>
            <div className="ui-card ui-tablewrap">
              <table className="ui-table" style={{ minWidth: 0 }}>
                <thead>
                  <tr>
                    <th scope="col">{t("Principle")}</th>
                    <th scope="col">{t("In UR InternLink")}</th>
                  </tr>
                </thead>
                <tbody>
                  {principles.map(([name, how]) => (
                    <tr key={name}>
                      <td className="ui-medium" style={{ height: "auto", padding: "16px", verticalAlign: "top", width: "32%" }}>
                        {name}
                      </td>
                      <td className="ui-soft" style={{ height: "auto", padding: "16px" }}>
                        {how}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="flex flex-col gap-6" aria-labelledby="access">
            <h2 id="access" className="ui-heading-l">
              {t("Accessibility and inclusion")}
            </h2>
            <p className="ui-soft max-w-prose">
              {t("We aim for WCAG 2.2 level AA and Apple's Human Interface Guidelines, because many students reach the web on a phone and mobile data is costly in Rwanda.")}
            </p>
            <ul className="ui-checks">
              {access.map((a) => (
                <li key={a} className="ui-check">
                  <Check {...ICON} />
                  {a}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </PublicLayout>
  );
}
