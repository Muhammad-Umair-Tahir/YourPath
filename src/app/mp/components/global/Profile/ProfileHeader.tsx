"use client";

import { Camera } from "lucide-react";
import UserImage from "../../UserImage";
import { useTranslations } from 'next-intl';
import stateStore from "@/store/zuStore";

interface ProfileHeaderProps {
  userName: string;
  email: string;
  user: any;
  onEditImage?: () => void;
}

const ProfileHeader = ({ userName, email, user, onEditImage }: ProfileHeaderProps) => {
  const { locale } = stateStore();
  const t = useTranslations('mp/profile');
  const isRTL = locale === 'ur' || locale === 'pa';

  return (
    <div className={`flex items-center w-full gap-6 mb-10 justify-between ${isRTL ? 'flex-row-reverse' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
  <p className="md:text-3xl text-2xl font-medium text-amber-700">{userName}</p>
  <p className="md:text-md text-sm text-gray-500">{email}</p>
      </div>
      <div className="relative group flex-shrink-0">
        <UserImage {...user} />
        {onEditImage && (
          <div
            className={`absolute bottom-0 ${isRTL ? 'left-0' : 'right-0'} bg-white border rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer`}
            onClick={onEditImage}
          >
            <Camera className="text-amber-400/40 size-4 group-hover:text-amber-600 transition-colors duration-200" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader; 