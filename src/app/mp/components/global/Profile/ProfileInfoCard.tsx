"use client";

import ProfileInfoItem from "./ProfileInfoItem";
import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import stateStore from "@/store/zuStore";

interface ProfileInfoCardProps {
  userName: string;
  email: string;
  createdAt: string | Date;
  onEditName?: () => void;
  onEditEmail?: () => void;
  onEditPassword?: () => void;
}

const ProfileInfoCard = ({
  userName,
  email,
  createdAt,
  onEditName,
  onEditEmail,
  onEditPassword
}: ProfileInfoCardProps) => {
  const { locale } = stateStore();
  const t = useTranslations('mp/profile.profile');
  const isRTL = locale === 'ur' || locale === 'pa';

  return (
    <div className={`bg-[#eaf0ff] border border-text-blue/20 p-6 w-full rounded-xl shadow-sm space-y-6 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ProfileInfoItem
        label={t('fullName')}
        value={userName || t('fullName')}
        onEdit={onEditName}
        showEdit={!!onEditName}
        isRTL={isRTL}
      />
      <ProfileInfoItem
        label={t('email')}
        value={email || t('email')}
        onEdit={onEditEmail}
        showEdit={!!onEditEmail}
        isRTL={isRTL}
      />
      <ProfileInfoItem
        label={t('password')}
        value={"*******"}
        valueColor="font-medium text-[#4c6fff]"
        onEdit={onEditPassword}
        showEdit={!!onEditPassword}
        isRTL={isRTL}
      />
      <ProfileInfoItem
        label={t('accountCreated')}
        value={format(new Date(createdAt ?? new Date()), "MMM d, yyyy")}
        valueColor="font-medium text-[#4c6fff]"
        isRTL={isRTL}
      />
    </div>
  );
};

export default ProfileInfoCard; 