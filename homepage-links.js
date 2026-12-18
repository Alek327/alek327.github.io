// Preserve links to sections of the former homepage.
const formerSections = new Map([
  ["#research", "research.html"],
  ["#methods", "research.html"],
  ["#scales", "research.html"],
  ["#projects", "projects.html"],
  ["#lowgrow", "projects.html"],
  ["#ecological-footprint", "projects.html"],
  ["#enerpredict", "projects.html"],
  ["#earlier-research", "projects.html"],
  ["#publications", "publications.html"],
  ["#background", "background.html"],
  ["#contact", "contact.html"],
]);
const destination = formerSections.get(window.location.hash);
if (destination) window.location.replace(destination + window.location.hash);
