"use client";

// ------------------------
// Imports
// ------------------------
import { useState } from "react";
import stateStore from "@/store/zuStore";
import { Menu } from "lucide-react";
import Cookies from "js-cookie";
import { useChatbotStore } from "../../store/chatbotStore";

// Component imports
import ProfileHeader from "./ProfileHeader";
import ProfileInfoCard from "./ProfileInfoCard";
import Sidebar from "./Sidebar";
import MessageDisplay from "./MessageDisplay";

// ------------------------
// Main Component
// ------------------------
const ProfileSettings = () => {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { user, userName } = stateStore();
  const { setFetchChat, setNewChat } = useChatbotStore();

  // Event Handlers
  const handleLogout = () => {
    Cookies.remove("serviceToken");
    setFetchChat(false);
    setNewChat(true);
    location.reload();
  };

  const handleEditImage = () => {
    console.log("Edit image clicked");
  };

  const handleEditName = () => {
    console.log("Edit name clicked");
  };

  const handleEditEmail = () => {
    console.log("Edit email clicked");
  };

  const handleUpdate = () => {
    setLoading(true);
    // TODO: Implement update logic
    setTimeout(() => {
      setLoading(false);
      setSuccessMessage("Profile updated successfully!");
    }, 1000);
  };

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  return (
    <div className="flex min-h-screen bg-[#f9fbff] text-[#1a1a1a]">
      {/* Mobile Menu Button */}
      <button
        onClick={toggleDrawer}
        // need to improve this
        className={`md:hidden ${isDrawerOpen && 'hidden'} fixed z-50 mt-[5rem] ml-4 text-dark-text-hover`}
        aria-label="Toggle menu"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <Sidebar
        userName={userName || ""}
        isOpen={isDrawerOpen}
        onClose={toggleDrawer}
        onLogout={handleLogout}
      />

      {/* Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
          onClick={toggleDrawer}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 md:px-10 px-4 py-10 flex bg-back-white flex-col items-center mt-[6rem] md:pl-10 ">
        <div className="w-full max-w-4xl">
          {/* Profile Header */}
          <ProfileHeader
            userName={userName || ""}
            email={user?.email || ""}
            user={user}
            onEditImage={handleEditImage}
          />

          {/* Profile Info Card */}
          <ProfileInfoCard
            createdAt={user?.createdAt || ""}
            userName={userName || ""}
            email={user?.email || ""}
            onEditName={handleEditName}
            onEditEmail={handleEditEmail}
          />
        </div>

        {/* Messages */}
        <MessageDisplay
          successMessage={successMessage}
          errorMessage={errorMessage}
        />
      </main>
    </div>
  );
};

export default ProfileSettings;
