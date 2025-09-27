"use client";

// Imports
import {useState} from "react";
import stateStore from "@/store/zuStore";
import Cookies from "js-cookie";
import {useTranslations} from 'next-intl';

// Component imports
import ProfileHeader from "../../components/global/Profile/ProfileHeader";
import ProfileInfoCard from "../../components/global/Profile/ProfileInfoCard";
import MessageDisplay from "../../components/global/MessageDisplay";

// Main Component
const ProfileSettings = () => {
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const {user, userName, locale} = stateStore();
  const t = useTranslations('mp/profile');
  const isRTL = locale === 'ur' || locale === 'pa';

  // Event Handlers
  const handleLogout = () => {
    Cookies.remove("serviceToken");
    localStorage.clear();
    sessionStorage.clear();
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

  const handleEditPassword = () => {
    console.log("Edit password clicked");
  };

  return (
    <div className={`w-full space-y-6 p-4 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Profile Header */}
      <ProfileHeader
        userName={userName || ""}
        email={user?.email || ""}
        user={user}
        onEditImage={handleEditImage}
      />

      {/* Profile Info Card */}
      <ProfileInfoCard
        createdAt={user?.createdAt || new Date()}
        userName={userName || ""}
        email={user?.email || ""}
        onEditName={handleEditName}
        onEditEmail={handleEditEmail}
        onEditPassword={handleEditPassword}
      />

      {/* Messages */}
      <MessageDisplay 
        successMessage={successMessage} 
        errorMessage={errorMessage} 
      />
    </div>
  );
};

export default ProfileSettings;
