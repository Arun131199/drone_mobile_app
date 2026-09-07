export const lookupPincode = async (pincode) => {
  if (!/^\d{6}$/.test(pincode)) return null;

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await res.json();

    if (data?.[0]?.Status === "Success" && data[0].PostOffice?.length > 0) {
      const office = data[0].PostOffice[0];
      return {
        city: office.District,
        state: office.State,
      };
    }
    return null;
  } catch (error) {
    console.log("Pincode lookup failed", error);
    return null;
  }
};