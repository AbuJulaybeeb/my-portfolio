import HirePage, { hireMetadata } from "@/components/HirePage";

const slug = "backend-developer";

export const metadata = hireMetadata(slug);

export default function Page() {
  return <HirePage slug={slug} />;
}
