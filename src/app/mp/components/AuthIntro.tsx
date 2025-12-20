// ----------------------------
// Imports
// ----------------------------
import Image from "next/image";
// ----------------------------
// Auth Intro code starts here: Its a code being used by both Login and Register pages
// ----------------------------
const AuthIntro = ({value = "Back"}: {value?: string}) => {
  return (
    <>
      <div className="text-center mb-8">
        <Image
          className="mx-auto"
          src={"/Logo/logo.svg"}
          width={50}
          height={50}
          alt={"YourPath AI"}
        />
        <h2 className="text-4xl font-bold mb-2">Welcome {value} 👋</h2>
        <p className="text-dark-custom-dark-blue mx-5">
          Unleash your true potential. Leverage the power of AI to supercharge your productivity.
        </p>
        <p className="text-dark-custom-dark-blue bg-dark-primary-text rounded-lg p-2 mt-5">
          Early Access! Some of the features might not work as expected.
        </p>
      </div>
    </>
  );
};
export default AuthIntro;
