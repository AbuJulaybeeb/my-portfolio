import HirePage, { hireMetadata } from "@/components/HirePage";

const slug = "full-stack-developer";

export const metadata = hireMetadata(slug);

export default function Page() {
  return <HirePage slug={slug} />;
}
