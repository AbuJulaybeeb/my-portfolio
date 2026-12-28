import HirePage, { hireMetadata } from "@/components/HirePage";

const slug = "web3-developer";

export const metadata = hireMetadata(slug);

export default function Page() {
  return <HirePage slug={slug} />;
}
