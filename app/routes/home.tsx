import type { Route } from "./+types/home";

export async function clientLoader(_: Route.ClientLoaderArgs) {
  await new Promise((res) => setTimeout(res, 1000))
}

export function HydrateFallback() {
  return <div>wait</div>
}

clientLoader.hydrate = true as const;

export default function Home() {
  return <div>hello</div>;
}