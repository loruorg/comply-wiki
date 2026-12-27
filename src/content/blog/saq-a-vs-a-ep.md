---
description: "PCI DSS SAQ A vs SAQ A-EP: SAQ A fits a redirect or provider iframe, SAQ A-EP fits a form you build. Learn which one your checkout needs and who confirms it."
faq:
  - answer: "A compliant provider doesn't pick your form; your integration does. SAQ A may fit if every payment page element comes from the provider. SAQ A-EP fits where your own website can affect the payment page, and card data reaching your servers likely means SAQ D."
    question: Does a PCI DSS compliant provider put me on SAQ A?
  - answer: An AOC is the attestation of compliance you sign alongside your SAQ. Your acquirer or payment brand decides what you submit, and buyers may ask for it in diligence. Confirm the choice with your acquirer in writing before you file.
    question: What is an AOC and who asks for it?
  - answer: "Your acquirer sets the cycle, and the PCI SSC's SAQ instructions and guidelines are the place to read the frequency. Redo the form early after a checkout redesign, a new third-party tag, a provider change or a move from iframe to direct post."
    question: How often do I complete an SAQ?
  - answer: "It can when the provider hosts the whole payment page and your own systems never touch card data. That fits the test that every payment page element comes from a compliant provider. If you embed the tool's form in your own pages, the script criterion applies."
    question: Can a payment link or invoice tool keep me on SAQ A?
image: /blog/saq-a-vs-a-ep/featured-acacd0bf6e7d.webp
image_alt: "Illustration for SAQ a vs SAQ A-EP in PCI DSS: Which form fits?"
publishDate: "2026-12-27"
schema_json: "{\"@context\":\"https://schema.org\",\"@graph\":[{\"@id\":\"https://comply.wiki/blog/saq-a-vs-a-ep#webpage\",\"@type\":[\"WebPage\",\"FAQPage\"],\"about\":[{\"@id\":\"https://www.wikidata.org/wiki/Q484847\",\"@type\":\"Thing\",\"description\":\"type of business industry usually conducted over the Internet\",\"name\":\"E-commerce\",\"sameAs\":[\"https://en.wikipedia.org/wiki/E-commerce\",\"https://www.wikidata.org/wiki/Q484847\",\"https://www.google.com/search?kgmid=/m/02m96\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q2065387\",\"@type\":\"Thing\",\"description\":\"set of security requirements for credit card processors\",\"name\":\"Payment Card Industry Data Security Standard\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Payment_Card_Industry_Data_Security_Standard\",\"https://www.wikidata.org/wiki/Q2065387\",\"https://www.google.com/search?kgmid=/m/0277lq5\"]}],\"datePublished\":\"2026-12-27\",\"description\":\"PCI DSS SAQ A vs SAQ A-EP: SAQ A fits a redirect or provider iframe, SAQ A-EP fits a form you build. Learn which one your checkout needs and who confirms it.\",\"inLanguage\":\"en\",\"isPartOf\":{\"@id\":\"https://comply.wiki/#website\"},\"mainEntity\":[{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"A compliant provider doesn't pick your form; your integration does. SAQ A may fit if every payment page element comes from the provider. SAQ A-EP fits where your own website can affect the payment page, and card data reaching your servers likely means SAQ D.\"},\"name\":\"Does a PCI DSS compliant provider put me on SAQ A?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"An AOC is the attestation of compliance you sign alongside your SAQ. Your acquirer or payment brand decides what you submit, and buyers may ask for it in diligence. Confirm the choice with your acquirer in writing before you file.\"},\"name\":\"What is an AOC and who asks for it?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"Your acquirer sets the cycle, and the PCI SSC's SAQ instructions and guidelines are the place to read the frequency. Redo the form early after a checkout redesign, a new third-party tag, a provider change or a move from iframe to direct post.\"},\"name\":\"How often do I complete an SAQ?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"It can when the provider hosts the whole payment page and your own systems never touch card data. That fits the test that every payment page element comes from a compliant provider. If you embed the tool's form in your own pages, the script criterion applies.\"},\"name\":\"Can a payment link or invoice tool keep me on SAQ A?\"}],\"mentions\":[{\"@id\":\"https://www.wikidata.org/wiki/Q179526\",\"@type\":\"Thing\",\"description\":\"element used to embed a document inside HTML\",\"name\":\"iframe\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q179526\",\"https://www.google.com/search?kgmid=/g/120qdpf4\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q18387244\",\"@type\":\"Organization\",\"description\":\"organization\",\"name\":\"Payment Card Industry Security Standards Council\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Payment_Card_Industry_Security_Standards_Council\",\"https://www.wikidata.org/wiki/Q18387244\",\"https://www.google.com/search?kgmid=/m/011f02_m\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q1501923\",\"@type\":\"Thing\",\"description\":\"method of evaluating computer and network security by simulating a cyber attack\",\"name\":\"Penetration test\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Penetration_test\",\"https://www.wikidata.org/wiki/Q1501923\",\"https://www.google.com/search?kgmid=/m/04gq7v\"]}],\"name\":\"SAQ a vs SAQ A-EP in PCI DSS: Which form fits?\",\"primaryImageOfPage\":{\"@type\":\"ImageObject\",\"url\":\"https://api.birchseek.com/m/IesnM5qce8XeDInCw5uAd12btbL4GBvJ.webp\"},\"url\":\"https://comply.wiki/blog/saq-a-vs-a-ep\"},{\"@id\":\"https://comply.wiki/blog/saq-a-vs-a-ep#article\",\"@type\":\"BlogPosting\",\"about\":[{\"@id\":\"https://www.wikidata.org/wiki/Q484847\"},{\"@id\":\"https://www.wikidata.org/wiki/Q2065387\"}],\"author\":{\"@id\":\"https://comply.wiki/#organization\"},\"citation\":[{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS SAQ A vs SAQ A-EP: Which One Is Yours?\",\"url\":\"https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/\"},{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS SAQ A vs SAQ A-EP vs SAQ D: which one applies?\",\"url\":\"https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide\"},{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS 4.0.1 checklist and requirements for SaaS (2026)\",\"url\":\"https://comply.wiki/pci-dss\"}],\"dateModified\":\"2026-12-27\",\"datePublished\":\"2026-12-27\",\"description\":\"PCI DSS SAQ A vs SAQ A-EP: SAQ A fits a redirect or provider iframe, SAQ A-EP fits a form you build. Learn which one your checkout needs and who confirms it.\",\"headline\":\"SAQ a vs SAQ A-EP in PCI DSS: Which form fits?\",\"image\":\"https://api.birchseek.com/m/IesnM5qce8XeDInCw5uAd12btbL4GBvJ.webp\",\"inLanguage\":\"en\",\"isPartOf\":{\"@id\":\"https://comply.wiki/blog/saq-a-vs-a-ep#webpage\"},\"keywords\":[\"pci dss saq a vs saq a-ep\"],\"mainEntityOfPage\":{\"@id\":\"https://comply.wiki/blog/saq-a-vs-a-ep#webpage\"},\"mentions\":[{\"@id\":\"https://www.wikidata.org/wiki/Q179526\"},{\"@id\":\"https://www.wikidata.org/wiki/Q18387244\"},{\"@id\":\"https://www.wikidata.org/wiki/Q1501923\"}],\"publisher\":{\"@id\":\"https://comply.wiki/#organization\"},\"wordCount\":1956},{\"@id\":\"https://comply.wiki/#website\",\"@type\":\"WebSite\",\"inLanguage\":\"en\",\"name\":\"comply.wiki\",\"publisher\":{\"@id\":\"https://comply.wiki/#organization\"},\"url\":\"https://comply.wiki/\"},{\"@id\":\"https://comply.wiki/#organization\",\"@type\":\"Organization\",\"knowsAbout\":[{\"@type\":\"Thing\",\"description\":\"organizational efforts to comply with relevant laws, policies, and regulations\",\"name\":\"Regulatory compliance\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Regulatory_compliance\",\"https://www.wikidata.org/wiki/Q626741\",\"https://www.google.com/search?kgmid=/m/053ldb\"]},{\"@type\":\"Thing\",\"description\":\"international standard concerning information security management system, part of the ISO/IEC 27000 family of standards\",\"name\":\"ISO/IEC 27001\",\"sameAs\":[\"https://en.wikipedia.org/wiki/ISO/IEC_27001\",\"https://www.wikidata.org/wiki/Q852641\",\"https://www.google.com/search?kgmid=/g/11b6bptfdq\"]},{\"@type\":\"Thing\",\"description\":\"European Union regulation on the processing of personal data\",\"name\":\"General Data Protection Regulation\",\"sameAs\":[\"https://en.wikipedia.org/wiki/General_Data_Protection_Regulation\",\"https://www.wikidata.org/wiki/Q1172506\",\"https://www.google.com/search?kgmid=/m/0pk_7xs\"]},{\"@type\":\"Thing\",\"description\":\"United States federal law concerning health information\",\"name\":\"Health Insurance Portability and Accountability Act\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Health_Insurance_Portability_and_Accountability_Act\",\"https://www.wikidata.org/wiki/Q606563\",\"https://www.google.com/search?kgmid=/m/021zj6\"]},{\"@type\":\"Thing\",\"description\":\"form of Internet-based computing, whereby shared resources, software and information are provided to computers and other devices\",\"name\":\"Cloud computing\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Cloud_computing\",\"https://www.wikidata.org/wiki/Q483639\",\"https://www.google.com/search?kgmid=/m/02y_9m3\"]},{\"@type\":\"Thing\",\"description\":\"AICPA report on controls at a service organization relevant to security, availability, processing integrity, confidentiality, or privacy.\",\"name\":\"SOC 2\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q136309472\"]},{\"@type\":\"Thing\",\"description\":\"practice of protecting information and systems by mitigating information risks\",\"name\":\"Information security\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Information_security\",\"https://www.wikidata.org/wiki/Q189900\",\"https://www.google.com/search?kgmid=/m/03whm\"]},{\"@type\":\"Thing\",\"description\":\"analysis with risk acceptance criteria or other decision parameters\",\"name\":\"Risk assessment\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Risk_assessment\",\"https://www.wikidata.org/wiki/Q1058438\",\"https://www.google.com/search?kgmid=/m/01g0zx\"]},{\"@type\":\"Thing\",\"description\":\"legal term from the GDPR: any information relating to an identified or identifiable natural person\",\"name\":\"personal data\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q63981718\"]},{\"@type\":\"Thing\",\"description\":\"assessement of the conformity to a norm by an independent party\",\"name\":\"Audit\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Audit\",\"https://www.wikidata.org/wiki/Q181487\",\"https://www.google.com/search?kgmid=/g/122qyhzb\"]},{\"@type\":\"Thing\",\"description\":\"information about health status, provision of health care, or payment for health care related to a specific individual\",\"name\":\"Protected health information\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Protected_health_information\",\"https://www.wikidata.org/wiki/Q7251300\",\"https://www.google.com/search?kgmid=/m/02q_qsj\"]},{\"@type\":\"Thing\",\"description\":\"intentional or unintentional release of secure information to an untrusted environment\",\"name\":\"Data breach\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Data_breach\",\"https://www.wikidata.org/wiki/Q1172486\",\"https://www.google.com/search?kgmid=/m/03c18t5\"]},{\"@type\":\"Thing\",\"description\":\"software licensing and delivery model in which software is licensed on a subscription basis and is centrally hosted\",\"name\":\"Software as a service\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Software_as_a_service\",\"https://www.wikidata.org/wiki/Q1254596\",\"https://www.google.com/search?kgmid=/m/06_4c_\"]},{\"@type\":\"Thing\",\"description\":\"cyber security program of the U. S. federal government\",\"name\":\"FedRAMP\",\"sameAs\":[\"https://en.wikipedia.org/wiki/FedRAMP\",\"https://www.wikidata.org/wiki/Q21070748\",\"https://www.google.com/search?kgmid=/m/013727m1\"]},{\"@type\":\"Thing\",\"description\":\"organization\",\"name\":\"American Institute of Certified Public Accountants\",\"sameAs\":[\"https://en.wikipedia.org/wiki/American_Institute_of_Certified_Public_Accountants\",\"https://www.wikidata.org/wiki/Q465177\",\"https://www.google.com/search?kgmid=/m/018xdv\"]},{\"@type\":\"Thing\",\"description\":\"controls that an organization needs to implement for protecting the confidentiality, availability, and integrity of assets from threats and vulnerabilities\",\"name\":\"Information security management\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Information_security_management\",\"https://www.wikidata.org/wiki/Q1662500\",\"https://www.google.com/search?kgmid=/m/02_t61\"]},{\"@type\":\"Thing\",\"description\":\"set of security requirements for credit card processors\",\"name\":\"Payment Card Industry Data Security Standard\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Payment_Card_Industry_Data_Security_Standard\",\"https://www.wikidata.org/wiki/Q2065387\",\"https://www.google.com/search?kgmid=/m/0277lq5\"]},{\"@type\":\"Thing\",\"description\":\"United States federal executive department\",\"name\":\"United States Department of Health and Human Services\",\"sameAs\":[\"https://en.wikipedia.org/wiki/United_States_Department_of_Health_and_Human_Services\",\"https://www.wikidata.org/wiki/Q942326\",\"https://www.google.com/search?kgmid=/m/0fyyq\"]},{\"@type\":\"Thing\",\"description\":\"selective restriction of access to a place or other resource, allowing only authorized users\",\"name\":\"Access control\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Access_control\",\"https://www.wikidata.org/wiki/Q228502\",\"https://www.google.com/search?kgmid=/m/0b494\"]},{\"@type\":\"Thing\",\"description\":\"protection of computer systems and networks from theft, damage, misuse or data leak\",\"name\":\"Computer security\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Computer_security\",\"https://www.wikidata.org/wiki/Q3510521\",\"https://www.google.com/search?kgmid=/m/022x_\"]}],\"name\":\"comply.wiki\",\"url\":\"https://comply.wiki/\"}]}"
tags:
  - pci dss
  - saq a
  - saq a-ep
  - saq d
  - payment integration
  - acquirer
title: "SAQ a vs SAQ A-EP in PCI DSS: Which form fits?"
---

**PCI DSS SAQ A vs SAQ A-EP turns on who supplies the payment page elements: [a redirect or fully provider-delivered iframe](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) fits SAQ A (embedded forms must also meet the script criterion in the 2025 revision), while [a form you build](https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/) that posts card data to the provider is SAQ A-EP. Card data on your servers is SAQ D.**

You are about to build or change a billing integration, or a buyer or acquirer has asked which SAQ you file. The integration decides the PCI DSS SAQ A vs SAQ A-EP question, so settle it before you build. Each path carries a different amount of validation work under [PCI DSS v4.0.1](https://comply.wiki/pci-dss).

After reading, you can pick the form, name the work it brings and know who confirms it.

> **Key Takeaways**
> - Your acquirer sets the route, so [confirm the SAQ with it](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) in writing before you build.
> - A merchant that fits neither form defaults to SAQ D.
> - [SAQ A shrank in January 2025](https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/), so recheck any embedded payment form against the script criterion in the revised form.
> - A SaaS company handling cards on behalf of its customers is a service provider, so neither merchant form applies.

## SAQ A vs SAQ A-EP: which one does your checkout need?

Your checkout needs SAQ A when the provider supplies every payment page element, and SAQ A-EP when your own site can affect the payment page.

![A split isometric illustration comparing simple web payments and complex data processing for security compliance.](/blog/saq-a-vs-a-ep/image-1-9aca8688c2af.webp)

| How the payment page reaches the buyer | Who supplies the form elements | Form |
| --- | --- | --- |
| Full redirect or payment link | Provider | SAQ A |
| Iframe delivered by the provider | Provider, entirely | SAQ A |
| Your own form posting card data to the provider | You | SAQ A-EP |
| Card data passing through your servers | You | SAQ D |

[Safeguard's SAQ decision guide](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) puts the SAQ A test plainly: if every payment page element comes from a PCI DSS compliant provider, SAQ A may fit. An iframe the provider delivers whole meets that test, and so does a redirect or a payment link.

An embedded form is the one case that must also meet the SAQ A script criterion. Read that criterion before you settle on the iframe.

[PCI Compliance Certification's comparison](https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/) draws the dividing line between the two forms at whether your own site can affect the payment page. A form you build and host sits on your page, even when it posts card data straight to the provider.

Your code and your page then sit between the buyer and the provider. That puts the form in SAQ A-EP.

The provider's compliance status doesn't change this. A compliant provider covers the elements it delivers, and its status doesn't extend to elements your own site supplies.

A merchant outside both forms lands on SAQ D, because anything else defaults to SAQ D. A merchant too large or too exposed for a self-assessment moves to a ROC instead. Read [who the PCI DSS level 1 merchant requirements bind](https://comply.wiki/blog/pci-dss-merchant-requirements) if a ROC may apply to you.

A redesign can move you between forms without changing provider. Replace the provider's hosted payment fields in an iframe with your own inputs that post to the same provider, and the form moves from SAQ A to SAQ A-EP. The provider and the cards stay the same. Treat that swap as a re-check trigger.

Each pattern suits a different team. A redirect or payment link fits teams that want the smallest validation scope and will accept the provider's page and branding. A provider iframe keeps the payment step inside your own layout without owning the card fields.

A direct post gives full control of the form, and you carry the extra SAQ A-EP controls. Nobody should choose card data through your servers from scratch: it's where a merchant lands when neither form fits.

## What did the 30 January 2025 revision remove from the form?

The revision removed three requirements from SAQ A and replaced them with an eligibility criterion about script attacks. [The PCI SSC's announcement](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) says that on 30 January 2025 it revised SAQ A, effective 31 March 2025. Requirements 6.4.3, 11.6.1 and 12.3.1 left the form.

Merchants embedding a third-party payment page or form, such as an iframe, must instead confirm their site is not susceptible to script attacks that could affect their e-commerce systems.

PCI SSC FAQ 1588 explains how to satisfy it and gives two ways to do so.

However you confirm it, keep the evidence for your acquirer.

Before the revision, a merchant using SAQ A answered three script-related requirements. Now the script risk is a condition of using SAQ A at all. If you can't confirm the criterion, SAQ A isn't your form.

The script controls still apply elsewhere. A merchant whose own site can affect the payment page still answers to them, and the full script controls remain in SAQ A-EP.

## What do SAQ A and SAQ A-EP require under PCI DSS v4.0.1?

SAQ A requires quarterly external scans by an approved vendor, while SAQ A-EP adds script controls, tamper detection, penetration testing, log review and vendor management. Each item below quotes [the PCI DSS v4.0.1 standard](https://docs-prv.pcisecuritystandards.org/PCI%20DSS/Standard/PCI-DSS-v4_0_1.pdf).

**SAQ A (redirect or fully provider-delivered iframe)**

The form is shorter than SAQ A-EP, and it still holds technical requirements that need evidence.

1. Quarterly external vulnerability scans (11.3.2). A scan you run yourself doesn't count.

**SAQ A-EP (your page posts card data directly to the provider)**

1. Script inventory and authorisation (6.4.3). Each script also needs a method that confirms it is authorised.
2. Change and tamper detection on the payment page (11.6.1).
3. External penetration test (11.4). The schedule is set out in [PCI DSS penetration testing frequency](https://comply.wiki/blog/pci-dss-penetration-testing-frequency).
4. Log review (10.2, 10.4).
5. Vendor management (12.8). 

### Requirement counts

Use the count printed on the SAQ you actually file. Totals differ depending on whether you count requirement numbers, sub-requirements or the answer rows on the form.

### Build once

The A-EP script, change, logging and penetration-test controls also serve other frameworks. Write each control once and map it to every framework through the [crosswalk of shared controls](https://comply.wiki/crosswalk).

## PCI DSS SAQ A vs SAQ A-EP: which integration should a SaaS company build?

A SaaS company should build the billing integration that carries the lightest SAQ it can live with, after settling whether it is a merchant or a service provider.

If you charge customers for your own subscriptions, you take cards as a merchant. If your product handles cards on behalf of your customers, you're a service provider, and the merchant SAQs don't apply to you. That route is covered in [PCI DSS service provider Level 1](https://comply.wiki/blog/pci-dss-provider-level-1).

For a merchant, the choice comes down to who supplies the payment page. [Safeguard's decision guide](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) says: "For an e-commerce merchant, the SAQ depends on how much of the payment page you control."

| Integration | Form and work | Checkout control |
| --- | --- | --- |
| Hosted checkout (redirect) | SAQ A, no script criterion | Lowest: the provider owns the page |
| Provider's embedded payment fields | SAQ A, plus the script criterion | Middle: your page frames fields the provider delivers |
| Custom form posting to the provider | SAQ A-EP, plus the script, penetration test and logging work | Highest: you build every element |

The same guide gives the rule: "If every payment page element comes from a PCI DSS compliant provider, SAQ A may fit." It adds that "Anything else defaults to SAQ D." Card data reaching your servers puts you there.

Pick the pattern before you write the checkout, because it settles the PCI DSS SAQ A vs SAQ A-EP question for you.

## How much time and money does each validation path take?

In the PCI DSS SAQ A vs SAQ A-EP choice, time and money rise with the number of requirements you must evidence. SAQ A with quarterly external scans sits toward the low end, SAQ A-EP with an external penetration test sits higher, and SAQ D or a ROC from a QSA sits at the top.

Each step up adds another party to schedule: a scanning vendor for scans, a tester for the penetration test, an assessor for a ROC. Ask each for a quote on your own scope before you plan a budget.

Start from the deal. A buyer or acquirer asks for the completed SAQ and the attestation of compliance, and it decides what evidence it wants.

Then count back. Take the date the documents are needed and subtract the time to book the first scan or penetration test, fix what it finds, and complete the form.

A redirect checkout leaves less to schedule than a direct post form that needs testing. The integration you pick also sets how early you must start.

Put your deal date against the [PCI DSS dates ahead](https://comply.wiki/deadlines), then [compare PCI DSS with the other frameworks](https://comply.wiki/compare) a buyer may ask for next. The [PCI DSS checklist](https://comply.wiki/pci-dss) lists the requirements behind each path.

## Frequently asked questions

### Does a PCI DSS compliant provider put me on SAQ A?

Your integration picks the form, and the provider's status does not. [SAQ A may fit](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) if every payment page element comes from the provider. [SAQ A-EP fits](https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/) where your own website can affect the payment page, and card data reaching your servers likely means SAQ D.

### What is an AOC and who asks for it?

An AOC is the attestation of compliance you sign alongside your SAQ. Your acquirer or payment brand decides what you submit, and buyers may ask for it in diligence. [Confirm the choice with your acquirer](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) in writing before you file.

### How often do I complete an SAQ?

Your acquirer sets the cycle, and the PCI SSC's SAQ instructions and guidelines state the frequency. Redo the form early after any change to how the payment page is built or which scripts it loads.

### Can a payment link or invoice tool keep me on SAQ A?

It can when the provider hosts the whole payment page and your own systems never touch card data. That fits the test that [every payment page element](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) comes from a compliant provider. If you embed the tool's form in your own pages, the script criterion applies.

## Ask your acquirer in writing, then choose the integration

Before you write any code, send your acquirer, or the payment brand that told you to validate, a written question. Name your integration pattern: a redirect, a provider-delivered iframe, or a form on your page that posts to the provider. Ask which SAQ applies, or whether a ROC is required instead.

In the PCI DSS SAQ A vs SAQ A-EP decision, [safeguard.sh advises](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) you to confirm the choice with your acquirer.

Send the question again whenever one of these changes:

- A checkout redesign
- A new third-party tag, such as analytics or chat
- A change of payment provider
- A move from an iframe to a direct post

Then choose the integration that gives you a form you can finish before the buyer's date. Count back from that date using [the dated events on comply.wiki](https://comply.wiki/deadlines), and leave room for the evidence the form asks for.

Work through [the full PCI DSS v4.0.1 checklist](https://comply.wiki/pci-dss), then tick your situation in [the scope finder on the comply.wiki index](https://comply.wiki). Both are free and ungated.

This is a reference, not legal advice. Your acquirer or a QSA decides edge cases, and you validate against the form they name.

## Sources

[PCI DSS SAQ A vs SAQ A-EP vs SAQ D: which one applies?](https://safeguard.sh/resources/blog/pci-dss-saq-a-vs-a-ep-vs-d-decision-guide) · [PCI DSS SAQ A vs SAQ A-EP: Which One Is Yours?](https://pcicompliancecertification.com/blog/pci-dss-saq-a-vs-saq-a-ep/) · [PCI DSS 4.0.1 checklist and requirements for SaaS (2026)](https://comply.wiki/pci-dss)

Facts checked on 24 December 2026 against 3 sources.
