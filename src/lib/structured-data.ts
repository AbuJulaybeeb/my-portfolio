import { services, site, skills, type Service } from "@/data/site";

const person = {
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: site.name,
  alternateName: site.handle,
  url: site.url,
  image: `${site.url}/images/jibril-raji-qasim.jpg`,
  description: site.description,
  jobTitle: services.map((service) => service.name),
  knowsAbout: skills.flatMap((group) => group.items),
  address: { "@type": "PostalAddress", addressCountry: "NG" },
  sameAs: [site.github, site.linkedin, site.x],
};

export const profilePage = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name },
    {
      "@type": "ProfilePage",
      url: site.url,
      name: site.title,
      dateModified: site.updated,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: person,
    },
  ],
};

export function servicePage(service: Service) {
  const url = `${site.url}/hire/${service.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        url,
        name: service.name,
        serviceType: service.name,
        description: service.metaDescription,
        areaServed: "Worldwide",
        provider: person,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: service.name, item: url },
        ],
      },
    ],
  };
}
