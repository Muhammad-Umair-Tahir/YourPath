import { PencilLine } from "lucide-react";

interface ProfileInfoItemProps {
  label: string;
  value: string;
  onEdit?: () => void;
  showEdit?: boolean;
  valueColor?: string;
  isRTL?: boolean;
}

const ProfileInfoItem = ({
  label,
  value,
  onEdit,
  showEdit = false,
  valueColor = "text-lg",
  isRTL = false
}: ProfileInfoItemProps) => (
  <div className={`flex items-center justify-between w-full ${isRTL ? 'flex-row-reverse' : ''}`}>
    <div className={`flex-1 ${isRTL ? 'text-right pr-4' : 'text-left'}`}>
  <p className="text-md text-neutral-500">{label}</p>
  <p className={valueColor}>{value}</p>
    </div>
    {showEdit && onEdit && (
      <div className={`flex-shrink-0 ${isRTL ? 'order-first' : ''}`}>
        <button
          onClick={onEdit}
          className="text-amber-600 group text-md font-medium hover:underline p-1"
        >
          <PencilLine className="text-amber-400/40 size-5 group-hover:text-amber-600 transition-colors duration-200" />
        </button>
      </div>
    )}
  </div>
);

export default ProfileInfoItem; 