import Verify from "./Verify";

function StaffVerify() {
  return (
    <Verify
      title="Staff Account Verification"
      pendingEmailKey="pendingVerifyEmail"
      redirectPath="/dashboard"
    />
  );
}

export default StaffVerify;
