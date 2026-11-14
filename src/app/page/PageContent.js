import Breadcrumb from "@/components/html/Breadcrumb";
import SectionTitle from "@/components/html/SectionTitle";

export default function PageContent({ page }) {

  const breadcrumbItems = [
    // { label: "Products", href: "/products" },
    { label: page.title },
  ];

// Split the page title into words
const titleWords = page.title ? page.title.split(" ") : [];
const firstWord = titleWords[0] || "";
const highlightWords = titleWords.slice(1).join(" ");

return (
    <div className="container py-3">
        <div className="d-flex justify-content-between align-items-center mb-3 pageheader">
            <SectionTitle as="h1" first={firstWord} highlight={highlightWords} />
            <Breadcrumb items={breadcrumbItems} />
        </div>
        <div className="row mt-4">
            <div className="col-12">
                    {/* Render HTML description */}
                    {page.description && (
                        <div
                            className="page-description"
                            dangerouslySetInnerHTML={{ __html: page.description }}
                        />
                    )}
            </div>
        </div>
    </div>
);
}
