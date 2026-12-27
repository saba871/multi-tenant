import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Suspense fallback={null}>
        <SignUp />
      </Suspense>
    </div>
  );
}
