/* =================================
   FREEWHEEL FACTORY — CUSTOMIZATION PAGE CONTENT

   Edit text, media and contact details here; the page reads everything
   from this file.

   MEDIA
   Only use footage / photos FWF owns or has permission to use.
   heroMedia.type:
     "youtube"   — any YouTube URL (watch, youtu.be, shorts, embed)
     "instagram" — an authorised Instagram post/reel URL (shown as a framed embed)
     "file"      — self-hosted licensed video, e.g. put it in /public/media/
                   and use url: "/media/customization-hero.mp4"
     null        — no video yet: the poster image is shown
   Photos: drop files in src/assets/customization/, import them below and
   set `image` on the service.
================================= */
import blueprint from "../assets/images/divisions-workshop.webp";

export const heroMedia = {
  type: null, // "youtube" | "instagram" | "file" | null
  url: null,
  poster: blueprint, // shown before the video plays, and if it cannot load
  title: "Freewheel Factory bicycle customization",
};

export const hero = {
  label: "CUSTOMIZATION DIVISION",
  heading: ["ENGINEER YOUR RIDE.", "DEFINE YOUR PERFORMANCE."],
  description:
    "From custom paint and finishing to suspension, wheels, drivetrain, brakes and complete builds — Freewheel Factory upgrades and customises your bicycle around the way you ride, with component compatibility reviewed by our technicians before any work begins.",
  cta: "EXPLORE CUSTOMIZATION",
  tagline: "BEYOND STOCK. BUILT AROUND YOU.",
};

/* Customization services — kept consistent with the Services page catalogue */
export const customizationServices = [
  {
    id: "paint",
    number: "01",
    title: "FRAME PAINTING & FINISHING",
    description:
      "Give your frame an identity of its own — custom colours, finishes and graphics, prepared and applied to suit the frame material.",
    points: ["Custom colours & colour matching", "Gloss, matte, satin & metallic finishes", "Graphics & decal application", "Frame protection film installation"],
    image: null, // close-up of a freshly painted frame
  },
  {
    id: "suspension",
    number: "02",
    title: "SUSPENSION UPGRADES",
    description:
      "Fork and rear-shock upgrades matched to your frame's travel, axle and mounting standards — then set up for your weight and terrain.",
    points: ["Fork & rear shock upgrades", "Sag & air-pressure setup", "Damping & suspension tuning", "Performance diagnosis"],
    image: null, // fork / shock on the workbench
  },
  {
    id: "wheels",
    number: "03",
    title: "WHEEL & TYRE UPGRADES",
    description:
      "Stronger, lighter or faster wheels — from complete wheelset upgrades and custom wheel builds to tyres chosen for your conditions.",
    points: ["Wheelset upgrades", "Custom wheel building", "Tubeless conversion", "Tyre performance upgrades"],
    image: null, // wheel being trued in a stand
  },
  {
    id: "drivetrain",
    number: "04",
    title: "DRIVETRAIN UPGRADES",
    description:
      "Crisper shifting and efficient power transfer — drivetrain components selected and installed as a compatible system.",
    points: ["Crankset & chainring upgrades", "Derailleur, cassette & chain", "Shifter upgrades", "Compatibility inspection"],
    image: null, // drivetrain close-up
  },
  {
    id: "brakes",
    number: "05",
    title: "BRAKE UPGRADES",
    description:
      "More power and consistency on long descents — brake systems, calipers and rotors upgraded, bled and aligned.",
    points: ["Brake system upgrades", "Caliper & lever upgrades", "Rotor size & type upgrades", "Bleeding & alignment"],
    image: null, // caliper and rotor close-up
  },
  {
    id: "cockpit",
    number: "06",
    title: "COCKPIT CUSTOMIZATION",
    description:
      "Control starts at your hands — handlebar, stem, grips, saddle and seatpost set up around your body and riding position.",
    points: ["Handlebar & stem setup", "Grips, saddle & seatpost", "Cockpit configuration", "Riding position assessment"],
    image: null, // cockpit from the rider's view
  },
  {
    id: "builds",
    number: "07",
    title: "COMPLETE BICYCLE BUILDS",
    description:
      "A bicycle built from the frame up — components selected for compatibility, assembled, routed and torqued to specification.",
    points: ["Custom bicycle builds", "Component installation", "Internal cable routing", "Torque specification checks"],
    image: null, // bike on a build stand
  },
];

export const process = [
  { number: "01", title: "SHARE YOUR BICYCLE", text: "Tell us your bicycle and what you want to change, with photos if you have them." },
  { number: "02", title: "TECHNICAL REVIEW", text: "FWF technicians review your request and check component compatibility." },
  { number: "03", title: "PROPOSAL & QUOTATION", text: "We contact you with recommended options and a quotation." },
  { number: "04", title: "BUILD & HANDOVER", text: "Once you approve, your bicycle is customised and checked before handover." },
];

/* Enquiry form options */
export const manufacturers = [
  "Commencal", "Specialized", "Trek", "Santa Cruz", "YT Industries", "Canyon",
  "Scott", "Norco", "Giant", "Cannondale", "Orbea", "Merida", "Other",
];

export const enquiryLimits = {
  maxFiles: 5,
  maxFileMB: 10,
  accept: "image/jpeg,image/png,image/webp,image/heic,image/heif",
};

/* Shown if online submission is unavailable. Fill in FWF's real details. */
export const fwfContact = {
  email: null, // e.g. "custom@freewheelfactory.com"
  phone: null, // e.g. "+91 …"
};

/* Future FWF Technical Hub — shown as "in development" only */
export const technicalHubRoadmap = [
  { title: "Original 3D bicycle models", text: "Accurate, authorised 3D models of real bicycles." },
  { title: "360° interactive viewing", text: "Rotate, zoom and inspect your bicycle from every angle." },
  { title: "Frame colour customization", text: "Preview paint colours and finishes on your frame." },
  { title: "Component replacement", text: "Swap forks, wheels, drivetrains and more in 3D." },
  { title: "Engineering compatibility checks", text: "Instant checks on axle, mount and drivetrain standards." },
];
