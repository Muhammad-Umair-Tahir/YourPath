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
    <div className={`bg-amber-50 border border-amber-100 p-6 w-full rounded-xl shadow-sm space-y-6 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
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
  valueColor="font-medium text-amber-700"
        onEdit={onEditPassword}
        showEdit={!!onEditPassword}
        isRTL={isRTL}
      />
      <ProfileInfoItem
        label={t('accountCreated')}
        value={format(new Date(createdAt ?? new Date()), "MMM d, yyyy")}
  valueColor="font-medium text-amber-700"
        isRTL={isRTL}
      />
    </div>
  );
};

export default ProfileInfoCard; 