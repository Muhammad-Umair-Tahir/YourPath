export const isMessageSender = (senderId: string, userId: string) => {
  return senderId === userId;
};

/**
 * Helper function to get only the fields that have changed
 * @param currentValues - Object containing current form values
 * @param initialValues - Object containing initial/original values
 * @returns Object containing only the fields that have changed
 */
export const getDirtyFields = <T extends Record<string, any>>(
  currentValues: T,
  initialValues: T
): Partial<T> => {
  const dirtyFields: Partial<T> = {};

  // Compare each field and include only changed ones
  Object.keys(currentValues).forEach((key) => {
    const currentValue = currentValues[key];
    const initialValue = initialValues[key];

    // Check if the value has actually changed (handles empty strings, null, undefined)
    if (currentValue !== initialValue) {
      dirtyFields[key as keyof T] = currentValue;
    }
  });

  return dirtyFields;
};

export const randomSessionIdGenerator = () => crypto.randomUUID();