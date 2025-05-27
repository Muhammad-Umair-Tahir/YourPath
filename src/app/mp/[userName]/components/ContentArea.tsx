"use client";

// ------------------------
// Imports
// ------------------------
import {useState} from "react";
import stateStore from "@/store/zuStore";
import {Formik, Form, Field, ErrorMessage} from "formik";
import * as Yup from "yup";
import {userProfileHandler} from "../../mpHandler/userProfileHandler";
import UserImage from "../../components/UserImage";
import {User, Settings, LogOut, ChevronLeft, Menu} from "lucide-react";
import Link from "next/link";
import Cookies from "js-cookie";
import {useChatbotStore} from "../../store/chatbotStore";

// ------------------------
// Validation schema
// ------------------------
const validationSchema = Yup.object().shape({
  bio: Yup.string().max(255, "Bio must be less than 255 characters"),
  degree: Yup.string(),
  department: Yup.string(),
  institution: Yup.string(),
  profilePicture: Yup.string(),
  userProfile: Yup.string(),
});

// ------------------------
// Component
// ------------------------
const ProfileSettings = () => {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {user, userName} = stateStore();

  const {setFetchChat, setNewChat} = useChatbotStore();

  const handleLogout = () => {
    Cookies.remove("serviceToken");
    setFetchChat(false);
    setNewChat(true);
    location.reload();
  };

  const handleEditImage = () => {
    console.log("Edit image clicked");
  }
  const [showDrawer, setShowDrawer] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  return (
    <div className="flex min-h-screen bg-[#f9fbff] text-[#1a1a1a]">
      {/* Mobile Menu Button */}
      <button 
        onClick={toggleDrawer}
        className="md:hidden fixed z-50 mt-[5rem] ml-4 text-dark-text-hover"
      >
        <Menu size={24} />
      </button>

     {/* Sidebar - Updated with smaller width for mobile */}
      <aside className={`
        fixed md:relative
        md:w-[20vw] w-[260px]
        bg-dark-text-hover text-white p-6
        flex flex-col justify-between
        rounded-tr-2xl rounded-br-2xl
        min-h-screen
        transition-transform duration-300
        md:translate-x-0
        ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'}
        z-40
        top-0
        left-0
      `}>
        <div className="mt-[5rem] space-y-10">
          <div>
            <h2 className="text-lg font-semibold mb-1">Welcome, {userName}.</h2>
            <p className="text-sm">Manage your MyPath account.</p>
          </div>
          <ul className="space-y-7 text-lg">
            <li className="flex items-center gap-2 relative space-x-6">
              <span className="w-2 h-2 bg-white absolute -left-4 top-1/2 -translate-y-1/2"></span>{" "}
              <User />
              My Profile
            </li>
            <li className="flex items-center gap-2 relative">
              <Link href="/mp/settings" className="flex items-center gap-2 w-full h-full space-x-6">
                <span className="w-2 h-2 bg-white absolute -left-4 top-1/2 -translate-y-1/2"></span>
                <Settings />
                Settings
              </Link>
            </li>
          </ul>
        </div>

        {/* Log Out Button */}
        <div className="text-sm mt-12 flex items-center gap-2 cursor-pointer mb-6">
          <button
            onClick={handleLogout}
            className="group flex w-full items-center rounded px-4 py-2.5 text-lg hover:bg-[#1E4AA1] transition-colors"
            role="menuitem"
          >
            <LogOut />
            <span className="pl-5">Log Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay - Updated z-index */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
          onClick={toggleDrawer}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-10 py-10 flex flex-col items-center mt-[6rem] md:pl-10 pl-16">
        <div className="w-full max-w-4xl">
          {/* <Link href={"mp/chatbot"} className="my-2 text-[#1D68FF] flex items-center hover:underline cursor-pointer">
            <ChevronLeft /> &nbsp;Go to Home
          </Link> */}
          {/* 
          <h1 className="text-2xl font-semibold mb-1">Your profile</h1>
          <p className="text-sm text-gray-600 mb-8">Manage your profile information</p> */}

          {/* Profile Image and Info */}
          <div className="flex items-center gap-6 mb-10 justify-between">
            <div>
              <p className="text-3xl font-semibold">{userName}</p>
              <p className="text-md text-gray-500">{user?.email}</p>
            </div>
            <div className="relative group">
              <UserImage {...user} />
              <div className="absolute bottom-0 right-0 bg-white border rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer" 
              onClick={handleEditImage}>
                📷
              </div>
            </div>
          </div>

          {/* Profile Info Card */}
          <div className="bg-[#eaf0ff] p-6 rounded-xl shadow-sm space-y-6 ">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-lg text-gray-500">Full Name:</p>
                <p className="font-medium">{userName || "Full Name"}</p>
              </div>
              <button className="text-[#4c6fff] text-md font-medium">Edit name</button>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-lg text-gray-500">Email:</p>
                <p className="font-medium">{user?.email || "Enter Email"}</p>
              </div>
              <button className="text-[#4c6fff] text-md font-medium">Edit email</button>
            </div>
            <div>
              <p className="text-lg text-gray-500">Account created:</p>
              <p className="font-medium text-[#4c6fff]">May 20, 2025</p>
            </div>
          </div>
        </div>

        {/* Update Button */}
        <div className="w-full max-w-4xl flex justify-end mt-6">
          <button
            type="submit"
            disabled={loading}
            className={`bg-dark-text-hover hover:bg-[#1E4AA1] text-white px-6 py-2 rounded-lg transition ${
              loading ? "bg-gray-400 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Updating..." : "Update"}
          </button>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="text-center text-white bg-green-600 mt-4 p-4 rounded-lg">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="text-center text-white bg-red-600 mt-4 p-4 rounded-lg">
            {errorMessage}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfileSettings;

{
  /* Form
        <Formik
          initialValues={{
            bio: "",
            degree: "",
            department: "",
            institution: "",
            profilePicture: "",
            userProfile: "",
          }}
          validationSchema={validationSchema}
          onSubmit={async (values) => {
            setLoading(true);
            try {
              const res = await userProfileHandler(values);
              if (res.status === 200) setSuccessMessage(res.message);
            } catch (error: any) {
              setErrorMessage(error.message);
            } finally {
              setLoading(false);
            }
          }}
        >
          {() => (
            <Form className="grid md:grid-cols-2 gap-6 max-w-4xl">
              <div>
                <label className="block text-sm font-medium">Bio</label>
                <Field
                  type="text"
                  name="bio"
                  placeholder="Enter a brief bio"
                  className="profile-input-field mt-1 w-full"
                />
                <ErrorMessage name="bio" component="div" className="text-sm text-red-600 mt-1" />
              </div>

              <div>
                <label className="block text-sm font-medium">Degree</label>
                <Field
                  type="text"
                  name="degree"
                  placeholder="Enter your degree"
                  className="profile-input-field mt-1 w-full"
                />
                <ErrorMessage name="degree" component="div" className="text-sm text-red-600 mt-1" />
              </div>

              <div>
                <label className="block text-sm font-medium">Department</label>
                <Field
                  type="text"
                  name="department"
                  placeholder="Enter your department"
                  className="profile-input-field mt-1 w-full"
                />
                <ErrorMessage
                  name="department"
                  component="div"
                  className="text-sm text-red-600 mt-1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Institution</label>
                <Field
                  type="text"
                  name="institution"
                  placeholder="Enter your institution"
                  className="profile-input-field mt-1 w-full"
                />
                <ErrorMessage
                  name="institution"
                  component="div"
                  className="text-sm text-red-600 mt-1"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium">You are</label>
                <Field name="userProfile">
                  {({field, form}: {field: any; form: any}) => (
                    <input
                      {...field}
                      list="roles"
                      placeholder="You are"
                      className="profile-input-field mt-1 w-full"
                      onChange={(e) => form.setFieldValue("userProfile", e.target.value)}
                    />
                  )}
                </Field>
                <datalist id="roles">
                  <option value="Student" />
                  <option value="Instructor" />
                  <option value="Mentor" />
                </datalist>
                <ErrorMessage
                  name="userProfile"
                  component="div"
                  className="text-sm text-red-600 mt-1"
                />
              </div>

             
            </Form>
          )}
        </Formik> */
}
