export const mapServiceToUI = (s) => ({
  id: s.id,
  serviceId: s.serviceId,
  service_name: s.serviceName,
  catregory: s.category || "General",
  bgColor: "#E8F8EC",
  buttonColor: "#4CAF50",
  description: s.aboutService,
  primaryImageUrl: s.serviceImage,
  photos: s.photos || [],
  useCases: (s.useCases || []).map((text, idx) => ({ id: idx, describe: text })),
  Comparison: [
    { id: 1, catregory: "Traditional Method", value: s.traditionalSpecific || [] },
    { id: 2, catregory: "Drone Method", value: s.droneSpecific || [] },
  ],
});