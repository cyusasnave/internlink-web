"use client";

import { GraduationCap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { qs } from "@/lib/api";
import { YEARS_OF_STUDY } from "@/lib/format";
import { useApi, useDebounced, useMeta } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Page as PageT, StudentBrief } from "@/lib/types";
import { Pager, SearchBox } from "@/components/manage";
import { Page } from "@/components/shell";
import { Avatar, EmptyState, ErrorNote, Select, Skeleton } from "@/components/ui";

export default function ManageStudents() {
  const { t } = useI18n();
  const meta = useMeta();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(0);
  const query = useDebounced(q);
  useEffect(() => setPage(0), [query, department, year]);
  const { data, error, loading } = useApi<PageT<StudentBrief>>(`/api/manage/students${qs({ q: query, department, year, page })}`);

  return (
    <Page title={t("Students")}>
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <SearchBox label={t("Search by name, email or student number")} value={q} onChange={setQ} />
        <Select aria-label={t("Department")} value={department} onChange={(e) => setDepartment(e.target.value)} placeholder={t("All departments")} options={(meta?.departments ?? []).map((d) => ({ value: d, label: t(d) }))} />
        <Select aria-label={t("Year of study")} value={year} onChange={(e) => setYear(e.target.value)} placeholder={t("All years")} options={YEARS_OF_STUDY.map((y) => ({ value: String(y), label: t("Year {n}", { n: y }) }))} />
      </div>
      {error && <ErrorNote message={error.message} />}
      {loading && !data ? (
        <Skeleton height={240} />
      ) : !data || data.content.length === 0 ? (
        <EmptyState icon={GraduationCap} title={t("No students match")} />
      ) : (
        <div className="ui-card ui-tablewrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th scope="col">{t("Student")}</th>
                <th scope="col">{t("Student number")}</th>
                <th scope="col">{t("Department")}</th>
                <th scope="col">{t("Year")}</th>
                <th scope="col">{t("Profile")}</th>
                <th scope="col">{t("CV")}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((s) => (
                <tr key={s.id} className="cursor-pointer" onClick={() => router.push(`/manage/students/${s.id}`)}>
                  <td>
                    <span className="ui-cellperson">
                      <Avatar name={s.fullName} />
                      <span>
                        <span className="block">{s.fullName}</span>
                        <span className="ui-muted block font-normal">{s.email}</span>
                      </span>
                    </span>
                  </td>
                  <td>{s.studentNumber}</td>
                  <td>{s.department ? t(s.department) : "—"}</td>
                  <td>{s.yearOfStudy ?? "—"}</td>
                  <td>{s.completion}%</td>
                  <td>{s.hasCv ? t("Yes") : t("No")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={data} onPage={setPage} />
    </Page>
  );
}
