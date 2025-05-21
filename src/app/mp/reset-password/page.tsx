import {Metadata} from "next";
import NewPasswordForm from "../components/Forms/New-Password";

export const metadata: Metadata = {
  title: "Reset Password | MyPath",
  description: "Reset your password to start using MyPath.",
  icons: "/Logo/logo.svg",
};

export default function ResetPassword() {
  return (
    <>
      <NewPasswordForm />
    </>
  );
}
