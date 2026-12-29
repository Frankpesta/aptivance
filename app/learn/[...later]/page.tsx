import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon, findComingSoon } from "@/components/app/ComingSoon";

type Props = PageProps<"/learn/[...later]">;

const find = async (props: Props) =>
  findComingSoon("student", `/learn/${(await props.params).later.join("/")}`);

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.label };
}

export default async function Page(props: Props) {
  const item = await find(props);
  if (!item?.comingSoon) notFound();
  return <ComingSoon title={item.label} text={item.comingSoon} />;
}
