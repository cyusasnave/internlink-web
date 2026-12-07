"use client";

import { useParams } from "next/navigation";
import { InternshipDetailView } from "@/components/internships";
import { PublicLayout } from "@/components/site";

export default function PublicInternship() {
  const { id } = useParams<{ id: string }>();
  return (
    <PublicLayout>
      <section className="lp-grey" style={{ padding: "48px 0 96px" }}>
        <div className="ui-wrap">
          <InternshipDetailView id={id} backHref="/internships" applicationsBase="/student/applications" />
        </div>
      </section>
    </PublicLayout>
  );
}
