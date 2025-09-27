"use client";
import {ErrorMessage, Field, Form, Formik} from "formik";
import {AlertCircle, ArrowRight, LockKeyhole, Mail} from "lucide-react";
import Link from "next/link";
import * as Yup from "yup";
import {forgotPasswordEmail} from "../../mpHandler/forgotPasswordHandler";
import {useEffect, useState} from "react";
import stateStore from "@/store/zuStore";
// Validation schema
const ForgotPasswordSchema = Yup.object().shape({
  userEmail: Yup.string()
    .email("Please enter a valid email address")
    .required("Email address is required"),
});

const ForgotEmail = ({
  setIsSubmitted,
  setSubmittedEmail,
}: {
  setIsSubmitted: (value: boolean) => void;
  setSubmittedEmail: (email: string) => void;
}) => {
  const {setEmail, email} = stateStore();

  const [message, setMessage] = useState<string | undefined>("");

  const handleSubmit = async (
    values: {userEmail: string},
    {setSubmitting}: {setSubmitting: (isSubmitting: boolean) => void},
  ) => {
    try {
      setEmail(values.userEmail);

      const resp = await forgotPasswordEmail(values);
      if (resp.status === 200) {
        setIsSubmitted(true);
        setSubmittedEmail(values.userEmail);
      } else if (resp.status === 404) {
        setMessage(resp.error);
      }
    } catch (err) {
      setMessage(err as string);
    } finally {
      setSubmitting(false);
    }
  };
  useEffect(() => {
    localStorage.setItem("email", email);
  }, [email]);
  return (
    <>
      <div className="p-2">
        <Formik
          initialValues={{userEmail: ""}}
          validationSchema={ForgotPasswordSchema}
          onSubmit={handleSubmit}
        >
          {({isSubmitting, errors, touched}) => (
            <Form className="space-y-4">
              <div className="relative">
                <label htmlFor="email" className="sr-only">Email Address</label>
                <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <Field
                  type="email"
                  id="email"
                  name="userEmail"
                  placeholder="student@innovista.edu"
                  className={`w-full pl-10 pr-4 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base font-[cursive] leading-6 py-2 ${
                    errors.userEmail && touched.userEmail ? "border-red-500" : ""
                  }`}
                />
                <ErrorMessage name="userEmail">
                  {(msg) => (
                    <div className="flex items-center mt-1 text-sm text-red-500">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {msg}
                    </div>
                  )}
                </ErrorMessage>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium py-3 rounded-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>Reset Password</>
                )}
              </button>

              <div className="text-center mt-2">
                <Link href="/mp/login" className="text-sm text-amber-600 hover:text-amber-800 font-medium">Back to login</Link>
              </div>
            </Form>
          )}
        </Formik>

        {message && (
          <div className="bg-red-500 text-white text-center my-3 p-2 rounded-md">
            <p>{message}</p>
          </div>
        )}
      </div>
    </>
  );
};

export default ForgotEmail;
