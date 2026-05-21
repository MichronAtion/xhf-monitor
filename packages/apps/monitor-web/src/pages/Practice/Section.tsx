// import { testContext } from "@/context";

export default function Section({ title, children }: { title: string, children: React.ReactNode }) {
  // return <testContext.Provider value={title}>{children}</testContext.Provider>
  return <div>{title}{children}</div>
}