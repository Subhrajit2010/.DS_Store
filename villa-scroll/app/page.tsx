import LoginGate from "@/components/LoginGate";
import VillaScrollExperience from "@/components/VillaScrollExperience";

export default function Home() {
  return (
    <main className="w-full bg-black">
      <LoginGate>
        <VillaScrollExperience />
      </LoginGate>
    </main>
  );
}
