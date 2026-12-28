import HirePage, { hireMetadata } from "@/components/HirePage";

const slug = "technical-project-manager";

export const metadata = hireMetadata(slug);

export default function Page() {
  return <HirePage slug={slug} />;
}
