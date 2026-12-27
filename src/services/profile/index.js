// profile-service public API. Other code imports from here only, never from ./user.js.
import { user } from './user.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// The delivery address as the cart needs it: name and city only, or null when none is saved.
// Street, email and id stay inside the profile service.
export const getDeliveryAddress = (u = user) =>
  u.address && u.city ? { name: u.name, city: u.city } : null
