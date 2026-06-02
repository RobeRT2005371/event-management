const FALLBACK_EVENT_IMAGE = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80";

// Event type specific images
const EVENT_TYPE_IMAGES = {
  football: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
  volleyball: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80",
  chess: "https://images.unsplash.com/photo-1570303008042-7eb6e1419b12?auto=format&fit=crop&w=1200&q=80",
  tennis: "https://images.unsplash.com/photo-1554224311-beee415c15cb?auto=format&fit=crop&w=1200&q=80",
  basketball: "https://images.unsplash.com/photo-1546519638-68711109d298?auto=format&fit=crop&w=1200&q=80",
  cricket: "https://images.unsplash.com/photo-1531415074968-36d100bb6014?auto=format&fit=crop&w=1200&q=80",
};

const getEventTypeImage = (eventTitle) => {
  if (!eventTitle) return FALLBACK_EVENT_IMAGE;
  
  const title = eventTitle.toLowerCase();
  
  if (title.includes("football")) return EVENT_TYPE_IMAGES.football;
  if (title.includes("volleyball")) return EVENT_TYPE_IMAGES.volleyball;
  if (title.includes("chess")) return EVENT_TYPE_IMAGES.chess;
  if (title.includes("tennis")) return EVENT_TYPE_IMAGES.tennis;
  if (title.includes("basketball")) return EVENT_TYPE_IMAGES.basketball;
  if (title.includes("cricket")) return EVENT_TYPE_IMAGES.cricket;
  
  return FALLBACK_EVENT_IMAGE;
};

export const resolveEventImageUrl = (image, eventTitle) => {
  if (image) {
    if (image.startsWith("http")) return image;
    return `${process.env.REACT_APP_API_BASE_URL || "http://localhost:5001"}${image}`;
  }
  return getEventTypeImage(eventTitle);
};

export default FALLBACK_EVENT_IMAGE;
