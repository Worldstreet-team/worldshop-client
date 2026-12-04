import { Dialog } from "@/components/app/dialog";
import { Button } from "@/components/ui/button";
import { cancelSignIn, signIn, useAuthPrompt } from "./session";

export function SignInSheet() {
  const reason = useAuthPrompt();
  return (
    <>
      {/* requireAuth looks for this to know the prompt can be shown */}
      <span id="sign-in-sheet" hidden />
      {reason && (
        <Dialog title="Sign in" onClose={cancelSignIn}>
          <p className="type-body">Sign in to {reason}. We’ll bring you back to what you were doing.</p>
          <p className="type-body-sm text-fg-muted">You sign in with your WorldStreet account, the same one you use across the WorldStreet apps.</p>
          <div className="flex flex-col gap-stack-sm">
            <Button type="button" onClick={signIn}>Continue to sign in</Button>
            <Button type="button" variant="ghost" onClick={cancelSignIn}>Cancel</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
