---
description: Does PCI DSS penetration testing frequency apply to you? Only if your SAQ or ROC includes Requirement 11.4. Find out which tests recur and when to retest.
faq:
  - answer: You need one only if your SAQ or ROC includes Requirement 11.4, which covers all ROCs, SAQ D and parts of some shorter SAQs. Check the Requirement 11 section of your SAQ, then ask your acquirer or QSA. Our PCI DSS checklist shows where 11.4 sits.
    question: Do I need a PCI penetration test if I use a hosted payment page or redirect?
  - answer: "Your own engineers can run it only if they're qualified and organisationally independent of the systems being tested, as Requirement 11.4.1 sets out. Your assessor decides whether a given engineer or team meets that bar, so ask them about the specific people who would run the test."
    question: Can my own engineers run the PCI penetration test?
  - answer: "A vulnerability scan can't replace a penetration test. Scans fall under 11.3.1 (internal) and 11.3.2 (external ASV), and penetration tests fall under 11.4. A penetration test goes beyond automated scanning by simulating real-world attacks to check whether vulnerabilities can be exploited."
    question: Does a vulnerability scan replace a penetration test?
  - answer: A SOC 2 or customer-requested pen test counts toward PCI DSS only if its scope, methodology and tester independence meet Requirement 11.4.1. Confirm that with your QSA before you rely on the report for your assessment, ideally before the test starts.
    question: Does my SOC 2 or customer-requested pen test count for PCI DSS?
  - answer: If the test finds exploitable vulnerabilities, you must correct them and repeat the test to verify the fixes, as Requirement 11.4.4 requires. Keep the original results, the remediation records and the retest report so you can hand all three to your assessor.
    question: What happens if the test finds exploitable vulnerabilities?
image: /blog/pci-dss-penetration-testing-frequency/featured-d1279f8668a8.webp
image_alt: "Illustration for PCI DSS penetration testing frequency: What applies"
publishDate: "2026-11-10"
schema_json: "{\"@context\":\"https://schema.org\",\"@graph\":[{\"@id\":\"https://comply.wiki/blog/pci-dss-penetration-testing-frequency#webpage\",\"@type\":[\"WebPage\",\"FAQPage\"],\"about\":[{\"@id\":\"https://www.wikidata.org/wiki/Q2065387\",\"@type\":\"Thing\",\"description\":\"set of security requirements for credit card processors\",\"name\":\"Payment Card Industry Data Security Standard\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Payment_Card_Industry_Data_Security_Standard\",\"https://www.wikidata.org/wiki/Q2065387\",\"https://www.google.com/search?kgmid=/m/0277lq5\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q1501923\",\"@type\":\"Thing\",\"description\":\"method of evaluating computer and network security by simulating a cyber attack\",\"name\":\"Penetration test\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Penetration_test\",\"https://www.wikidata.org/wiki/Q1501923\",\"https://www.google.com/search?kgmid=/m/04gq7v\"]}],\"datePublished\":\"2026-11-10\",\"description\":\"Does PCI DSS penetration testing frequency apply to you? Only if your SAQ or ROC includes Requirement 11.4. Find out which tests recur and when to retest.\",\"inLanguage\":\"en\",\"isPartOf\":{\"@id\":\"https://comply.wiki/#website\"},\"mainEntity\":[{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"You need one only if your SAQ or ROC includes Requirement 11.4, which covers all ROCs, SAQ D and parts of some shorter SAQs. Check the Requirement 11 section of your SAQ, then ask your acquirer or QSA. Our PCI DSS checklist shows where 11.4 sits.\"},\"name\":\"Do I need a PCI penetration test if I use a hosted payment page or redirect?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"Your own engineers can run it only if they're qualified and organisationally independent of the systems being tested, as Requirement 11.4.1 sets out. Your assessor decides whether a given engineer or team meets that bar, so ask them about the specific people who would run the test.\"},\"name\":\"Can my own engineers run the PCI penetration test?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"A vulnerability scan can't replace a penetration test. Scans fall under 11.3.1 (internal) and 11.3.2 (external ASV), and penetration tests fall under 11.4. A penetration test goes beyond automated scanning by simulating real-world attacks to check whether vulnerabilities can be exploited.\"},\"name\":\"Does a vulnerability scan replace a penetration test?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"A SOC 2 or customer-requested pen test counts toward PCI DSS only if its scope, methodology and tester independence meet Requirement 11.4.1. Confirm that with your QSA before you rely on the report for your assessment, ideally before the test starts.\"},\"name\":\"Does my SOC 2 or customer-requested pen test count for PCI DSS?\"},{\"@type\":\"Question\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"If the test finds exploitable vulnerabilities, you must correct them and repeat the test to verify the fixes, as Requirement 11.4.4 requires. Keep the original results, the remediation records and the retest report so you can hand all three to your assessor.\"},\"name\":\"What happens if the test finds exploitable vulnerabilities?\"}],\"mentions\":[{\"@id\":\"https://www.wikidata.org/wiki/Q3477744\",\"@type\":\"Thing\",\"description\":\"act of splitting of a computer network into subnetworks, each being a network segment or network layer\",\"name\":\"Network segmentation\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Network_segmentation\",\"https://www.wikidata.org/wiki/Q3477744\",\"https://www.google.com/search?kgmid=/m/01g2x1\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q2169973\",\"@type\":\"Thing\",\"description\":\"organization that provides organizations with services\",\"name\":\"Service provider\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Service_provider\",\"https://www.wikidata.org/wiki/Q2169973\",\"https://www.google.com/search?kgmid=/m/05gnpr\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q483639\",\"@type\":\"Thing\",\"description\":\"form of Internet-based computing, whereby shared resources, software and information are provided to computers and other devices\",\"name\":\"Cloud computing\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Cloud_computing\",\"https://www.wikidata.org/wiki/Q483639\",\"https://www.google.com/search?kgmid=/m/02y_9m3\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q18387244\",\"@type\":\"Organization\",\"description\":\"organization\",\"name\":\"Payment Card Industry Security Standards Council\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Payment_Card_Industry_Security_Standards_Council\",\"https://www.wikidata.org/wiki/Q18387244\",\"https://www.google.com/search?kgmid=/m/011f02_m\"]},{\"@id\":\"https://www.wikidata.org/wiki/Q1254596\",\"@type\":\"Thing\",\"description\":\"software licensing and delivery model in which software is licensed on a subscription basis and is centrally hosted\",\"name\":\"Software as a service\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Software_as_a_service\",\"https://www.wikidata.org/wiki/Q1254596\",\"https://www.google.com/search?kgmid=/m/06_4c_\"]}],\"name\":\"PCI DSS penetration testing frequency: What applies\",\"primaryImageOfPage\":{\"@type\":\"ImageObject\",\"url\":\"https://api.birchseek.com/m/HdYIxbrwiZAy291FvKLTNViY7Z2sTMwo.webp\"},\"url\":\"https://comply.wiki/blog/pci-dss-penetration-testing-frequency\"},{\"@id\":\"https://comply.wiki/blog/pci-dss-penetration-testing-frequency#article\",\"@type\":\"BlogPosting\",\"about\":[{\"@id\":\"https://www.wikidata.org/wiki/Q2065387\"},{\"@id\":\"https://www.wikidata.org/wiki/Q1501923\"}],\"author\":{\"@id\":\"https://comply.wiki/#organization\"},\"citation\":[{\"@type\":\"CreativeWork\",\"name\":\"PCI Penetration Testing: PCI DSS Requirements \\u0026 Scope\",\"url\":\"https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide\"},{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS Penetration Testing Frequency: How Often Do You Really Need to ...\",\"url\":\"https://www.penetrify.cloud/en/blog/pci-dss-penetration-testing-frequency-how-often-do-you-really-need-to-test-pci-dss-penetration-testing-frequency\"},{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS Penetration Testing Requirements: Scope, Frequency, Methodology \\u0026 Reporting\",\"url\":\"https://poliwriter.com/guides/pci-dss-penetration-testing-requirements\"},{\"@type\":\"CreativeWork\",\"name\":\"PCI DSS Penetration Testing Requirements: Scope, Frequency, and ...\",\"url\":\"https://iterasec.com/blog/pci-dss-penetration-testing-requirements/\"},{\"@type\":\"CreativeWork\",\"name\":\"Information Supplement: Guidance for PCI DSS Scoping and Network Segmentation\",\"url\":\"https://listings.pcisecuritystandards.org/documents/Guidance-PCI-DSS-Scoping-and-Segmentation_v1.pdf\"}],\"dateModified\":\"2026-11-10\",\"datePublished\":\"2026-11-10\",\"description\":\"Does PCI DSS penetration testing frequency apply to you? Only if your SAQ or ROC includes Requirement 11.4. Find out which tests recur and when to retest.\",\"headline\":\"PCI DSS penetration testing frequency: What applies\",\"image\":\"https://api.birchseek.com/m/HdYIxbrwiZAy291FvKLTNViY7Z2sTMwo.webp\",\"inLanguage\":\"en\",\"isPartOf\":{\"@id\":\"https://comply.wiki/blog/pci-dss-penetration-testing-frequency#webpage\"},\"keywords\":[\"PCI DSS penetration testing frequency\"],\"mainEntityOfPage\":{\"@id\":\"https://comply.wiki/blog/pci-dss-penetration-testing-frequency#webpage\"},\"mentions\":[{\"@id\":\"https://www.wikidata.org/wiki/Q3477744\"},{\"@id\":\"https://www.wikidata.org/wiki/Q2169973\"},{\"@id\":\"https://www.wikidata.org/wiki/Q483639\"},{\"@id\":\"https://www.wikidata.org/wiki/Q18387244\"},{\"@id\":\"https://www.wikidata.org/wiki/Q1254596\"}],\"publisher\":{\"@id\":\"https://comply.wiki/#organization\"},\"wordCount\":2778},{\"@id\":\"https://comply.wiki/#website\",\"@type\":\"WebSite\",\"inLanguage\":\"en\",\"name\":\"comply.wiki\",\"publisher\":{\"@id\":\"https://comply.wiki/#organization\"},\"url\":\"https://comply.wiki/\"},{\"@id\":\"https://comply.wiki/#organization\",\"@type\":\"Organization\",\"knowsAbout\":[{\"@type\":\"Thing\",\"description\":\"European Union regulation on the processing of personal data\",\"name\":\"General Data Protection Regulation\",\"sameAs\":[\"https://en.wikipedia.org/wiki/General_Data_Protection_Regulation\",\"https://www.wikidata.org/wiki/Q1172506\",\"https://www.google.com/search?kgmid=/m/0pk_7xs\"]},{\"@type\":\"Thing\",\"description\":\"practice of protecting information and systems by mitigating information risks\",\"name\":\"Information security\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Information_security\",\"https://www.wikidata.org/wiki/Q189900\",\"https://www.google.com/search?kgmid=/m/03whm\"]},{\"@type\":\"Thing\",\"description\":\"international standard concerning information security management system, part of the ISO/IEC 27000 family of standards\",\"name\":\"ISO/IEC 27001\",\"sameAs\":[\"https://en.wikipedia.org/wiki/ISO/IEC_27001\",\"https://www.wikidata.org/wiki/Q852641\",\"https://www.google.com/search?kgmid=/g/11b6bptfdq\"]},{\"@type\":\"Thing\",\"description\":\"organizational efforts to comply with relevant laws, policies, and regulations\",\"name\":\"Regulatory compliance\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Regulatory_compliance\",\"https://www.wikidata.org/wiki/Q626741\",\"https://www.google.com/search?kgmid=/m/053ldb\"]},{\"@type\":\"Thing\",\"description\":\"intentional or unintentional release of secure information to an untrusted environment\",\"name\":\"Data breach\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Data_breach\",\"https://www.wikidata.org/wiki/Q1172486\",\"https://www.google.com/search?kgmid=/m/03c18t5\"]},{\"@type\":\"Thing\",\"description\":\"legal term from the GDPR: any information relating to an identified or identifiable natural person\",\"name\":\"personal data\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q63981718\"]},{\"@type\":\"Thing\",\"description\":\"controls that an organization needs to implement for protecting the confidentiality, availability, and integrity of assets from threats and vulnerabilities\",\"name\":\"Information security management\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Information_security_management\",\"https://www.wikidata.org/wiki/Q1662500\",\"https://www.google.com/search?kgmid=/m/02_t61\"]},{\"@type\":\"Thing\",\"description\":\"form of Internet-based computing, whereby shared resources, software and information are provided to computers and other devices\",\"name\":\"Cloud computing\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Cloud_computing\",\"https://www.wikidata.org/wiki/Q483639\",\"https://www.google.com/search?kgmid=/m/02y_9m3\"]},{\"@type\":\"Thing\",\"description\":\"analysis with risk acceptance criteria or other decision parameters\",\"name\":\"Risk assessment\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Risk_assessment\",\"https://www.wikidata.org/wiki/Q1058438\",\"https://www.google.com/search?kgmid=/m/01g0zx\"]},{\"@type\":\"Thing\",\"description\":\"natural or legal person, public authority, agency or other body which determines the purposes and means of personal data processing\",\"name\":\"data controller\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q59859818\"]},{\"@type\":\"Thing\",\"description\":\"software licensing and delivery model in which software is licensed on a subscription basis and is centrally hosted\",\"name\":\"Software as a service\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Software_as_a_service\",\"https://www.wikidata.org/wiki/Q1254596\",\"https://www.google.com/search?kgmid=/m/06_4c_\"]},{\"@type\":\"Thing\",\"description\":\"legal term defined in the GDPR\",\"name\":\"data processor\",\"sameAs\":[\"https://www.wikidata.org/wiki/Q125537652\"]},{\"@type\":\"Thing\",\"description\":\"management to identification, evaluation, and prioritization of risks\",\"name\":\"Risk management\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Risk_management\",\"https://www.wikidata.org/wiki/Q189447\",\"https://www.google.com/search?kgmid=/m/06k_y\"]},{\"@type\":\"Thing\",\"description\":\"systematic and independent examination of books, accounts, documents and vouchers of an organization\",\"name\":\"Audit\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Audit\",\"https://www.wikidata.org/wiki/Q181487\",\"https://www.google.com/search?kgmid=/g/122qyhzb\"]},{\"@type\":\"Thing\",\"description\":\"cyber security program of the U. S. federal government\",\"name\":\"FedRAMP\",\"sameAs\":[\"https://en.wikipedia.org/wiki/FedRAMP\",\"https://www.wikidata.org/wiki/Q21070748\",\"https://www.google.com/search?kgmid=/m/013727m1\"]},{\"@type\":\"Thing\",\"description\":\"method of evaluating computer and network security by simulating a cyber attack\",\"name\":\"Penetration test\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Penetration_test\",\"https://www.wikidata.org/wiki/Q1501923\",\"https://www.google.com/search?kgmid=/m/04gq7v\"]},{\"@type\":\"Thing\",\"description\":\"California data privacy law\",\"name\":\"California Consumer Privacy Act\",\"sameAs\":[\"https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act\",\"https://www.wikidata.org/wiki/Q60754243\",\"https://www.google.com/search?kgmid=/g/11fhr0_x97\"]},{\"@type\":\"Thing\",\"description\":\"European Union regulation\",\"name\":\"Digital Operational Resilience Act\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Digital_Operational_Resilience_Act\",\"https://www.wikidata.org/wiki/Q126368073\",\"https://www.google.com/search?kgmid=/g/11y4xh9m8z\"]},{\"@type\":\"Thing\",\"description\":\"protection of computer systems and networks from theft, damage, misuse or data leak\",\"name\":\"Computer security\",\"sameAs\":[\"https://en.wikipedia.org/wiki/Computer_security\",\"https://www.wikidata.org/wiki/Q3510521\",\"https://www.google.com/search?kgmid=/m/022x_\"]},{\"@type\":\"Thing\",\"description\":\"measurement standards laboratory in the United States\",\"name\":\"National Institute of Standards and Technology\",\"sameAs\":[\"https://en.wikipedia.org/wiki/National_Institute_of_Standards_and_Technology\",\"https://www.wikidata.org/wiki/Q176691\",\"https://www.google.com/search?kgmid=/m/05hhw\"]}],\"name\":\"comply.wiki\",\"url\":\"https://comply.wiki/\"}]}"
tags:
  - pci dss
  - penetration testing
  - requirement 11.4
  - saas compliance
  - service providers
  - qsa
title: "PCI DSS penetration testing frequency: What applies"
---

**PCI DSS penetration testing frequency matters only if your SAQ or ROC includes [Requirement 11.4](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide). If it does, the internal (11.4.2) and external (11.4.3) tests recur on a set cycle and run again after any [significant infrastructure or application change](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/). Segmentation testing (11.4.5) applies when segmentation reduces scope; service providers using it add 11.4.6.**

A payments customer, an acquirer or your QSA has asked for a penetration test report, or a SAQ or ROC signing date is coming up. The decision in front of you is whether Requirement 11.4 binds you and, if it does, how often you test.

After reading, you can make that decision, name the requirement behind each test, and place the test, remediation and retest before the signing date. This is a reference, not legal advice; your QSA or assessor decides edge cases.

> **Key Takeaways**
> - Penetration tests sit under [Requirement 11.4 in PCI DSS 4.0](https://poliwriter.com/guides/pci-dss-penetration-testing-requirements); cite 11.4 when briefing a tester.
> - The Council leaves ["after any significant change" undefined](https://www.penetrify.cloud/en/blog/pci-dss-penetration-testing-frequency-how-often-do-you-really-need-to-test-pci-dss-penetration-testing-frequency), so confirm edge cases with your QSA before the change ships.
> - [All ROCs and SAQ D](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) include 11.4; if yours doesn't, a customer asking for a test is making a commercial request.

## Does PCI DSS penetration testing apply to your SaaS company?

Requirement 11.4 binds your SaaS company only if the assessment you validate against includes it. Three things decide that: the assessment type (SAQ or ROC), which SAQ applies, and whether you are a service provider.

![Illustration for Does PCI DSS penetration testing apply to your SaaS company?](/blog/pci-dss-penetration-testing-frequency/image-1-9a8d355a787b.webp)

[Iterasec's guide](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/) says PCI DSS reaches entities that store, process or transmit card data, "as well as those that could affect the security of that data". If you're unsure PCI DSS touches you at all, start at the [comply.wiki index](https://comply.wiki/) or the [sector regimes hub](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/).

[DeepStrike](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) says pen testing is required for entities whose assessment includes Requirement 11.4, and lists "all ROCs and SAQ D, and parts of some shorter SAQs." A ROC with Requirement 11 in scope therefore includes 11.4. A shorter SAQ may or may not, and you shouldn't guess which.

If your product redirects buyers to a processor's hosted payment page and never sees card numbers, open the PCI SSC documents for SAQ A and SAQ A-EP before you book a tester. Read the Requirement 11 part of each, line by line, and note whether 11.4 items appear.

The Requirement 11 part of the SAQ you're assigned is the answer for that SAQ, whatever a vendor blog says.

Run these checks in order:

1. Confirm which SAQ type your acquirer or customer assigns.
2. Read that SAQ's eligibility criteria and check your setup meets every one.
3. Ask your QSA or acquirer in writing whether 11.4 is in your assessment.

If you validate as a service provider, ask the same question about SAQ D for service providers. Read its Requirement 11 part rather than assuming it matches the merchant version.

A customer's SAQ type doesn't fix yours. PCI DSS compliance is validated, and your acquirer or customer decides who must validate and how. The [comply.wiki PCI DSS framework page](https://comply.wiki/pci-dss) lays out the SAQ differences for SaaS companies.

## What PCI DSS penetration testing frequency does the standard set?

PCI DSS Requirements 11.4.2 (internal) and 11.4.3 (external) each set a recurring penetration test cycle and require a retest after significant change. Requirement 11.4.5 adds segmentation testing when segmentation reduces scope, and 11.4.6 gives service providers their own segmentation cycle.

| Requirement | What it covers | Frequency |
| --- | --- | --- |
| 11.4.1 | Penetration testing methodology | None. Defines the approach |
| 11.4.2 | Internal penetration test | Recurring cycle, and after significant change |
| 11.4.3 | External penetration test | Recurring cycle, and after significant change |
| 11.4.4 | Exploitable findings | Corrected, then retested |
| 11.4.5 | Segmentation controls test | Recurring cycle, and after changes to segmentation controls or methods. Only if segmentation reduces scope |
| 11.4.6 | Service provider segmentation test | Its own service provider cycle, and after changes |
| 11.4.7 | Multi-tenant service providers supporting customers' external testing | A support duty, not a test cycle |

The requirement numbers follow v4.0.1, so cite the number your tester or assessor means. Copy each cycle from the [v4.0.1 requirement text](https://docs-prv.pcisecuritystandards.org/PCI%20DSS/Standard/PCI-DSS-v4_0_1.pdf) in the PCI SSC Document Library rather than from a summary, because a mis-copied interval ends up in a statement of work.

Requirement 11.4.1 is where your documented methodology lives. It tells a tester how to test, so it belongs in the engagement brief, but it never makes a test due.

Each cycle is an interval, not a calendar date, so PCI DSS penetration testing frequency runs from when the last test ran.

Requirements 11.4.2 and 11.4.3 bind any entity whose assessment includes Requirement 11.4. Requirement 11.4.5 binds entities that use segmentation to reduce scope, and 11.4.6 and 11.4.7 bind service providers, including multi-tenant platforms. The [PCI DSS framework page](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/) lists the full checklist.

## What counts as a significant change for PCI DSS penetration testing frequency?

For a SaaS release, PCI DSS penetration testing frequency turns on whether the release counts as a significant change, and the standard doesn't define that term.

As [Penetrify points out](https://www.penetrify.cloud/en/blog/pci-dss-penetration-testing-frequency-how-often-do-you-really-need-to-test-pci-dss-penetration-testing-frequency), the phrase "after any significant change" is left undefined by the PCI Security Standards Council.

Run each release through these steps. The [PCI DSS checklist](https://comply.wiki/pci-dss) holds the rest of the work.

1. List what the release touches. Write down the services, payment page scripts, infrastructure components and third parties it changes, so a script change can't slip past review.
2. Check the release against the trigger list. Any match means you treat it as significant until your QSA says otherwise:
 - A new or changed payment flow, or a changed payment page script (a change in the flow of account data).
 - A change to the cardholder data environment boundary or to segmentation controls (a change to the CDE boundary or assessment scope).
 - A hosting, cloud account or network architecture migration (a change to the CDE's supporting infrastructure).
 - A major upgrade or replacement of software or infrastructure components in the CDE.
 - A new third party with access to the CDE.

The last two steps record and confirm the decision.

3. Record the decision. Log the release, the change type checked, the result and who decided. The log is your evidence that every release was checked, including the ones you judged routine.
4. Ask your QSA before the change ships. The standard is silent on where routine releases and patches stop and significant changes start, so the boundary is a matter for you and your assessor.

Moving the payment service to a new cloud account matches the hosting and cloud account trigger, and it probably changes the CDE boundary too. Log it as significant, confirm the applicable requirements on the new systems, and tell your QSA before cutover so the retest is planned.

For PCI DSS penetration testing frequency, the record for that move is a dated log entry, a named decision-maker and a scheduled test.

## What extra penetration testing rules apply to service providers?

[Requirement 11.4.6](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/) applies to service providers that use segmentation to reduce scope. Its interval is the cycle written into 11.4.6, and again after any change to segmentation controls or methods. It runs alongside the 11.4.5 cycle.

For 11.4.6, keep the methodology, the results for each segmentation control in use, and evidence that the controls isolate the cardholder data environment (CDE) from out-of-scope systems.

The PCI SSC information supplement, [Guidance for PCI DSS Scoping and Network Segmentation](https://listings.pcisecuritystandards.org/documents/Guidance-PCI-DSS-Scoping-and-Segmentation_v1.pdf), explains how segmentation affects scope.

Requirement 11.4.7 applies to multi-tenant service providers only and follows their customers' external tests under 11.4.3 and 11.4.4. It doesn't have an interval of its own. Keep whatever shows you supported those tests; the QSA confirms what evidence or access satisfies this for your platform.

Requirement 11.4.7 was a best practice "until 31 March 2025". It has been mandatory since then, and the [dates ahead page](https://comply.wiki/deadlines) tracks it with the other PCI DSS dates.

Both rules add to PCI DSS penetration testing frequency for service providers. Requirement 11.4 appears in "all ROCs and SAQ D", so a service provider validating with SAQ D or a ROC carries 11.4.6 and, if multi-tenant, 11.4.7. Check them against the [PCI DSS checklist](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) before you book a tester.

## Penetration test, ASV scan or internal scan: which requirement is which?

Internal and external scans are Requirements 11.3.1 and 11.3.2, penetration tests are 11.4, and PCI DSS v4.0.1 treats them as three separate requirements: buying one doesn't satisfy another.

| | Internal vulnerability scan | External ASV scan | Penetration test |
| --- | --- | --- | --- |
| Requirement | 11.3.1 | 11.3.2 | 11.4.1 to 11.4.7 |
| Method | Automated | Automated | Manual, objective-driven |
| Performed by | Qualified, independent personnel | Approved Scanning Vendor | Qualified internal resource or external third party |
| Cadence | Every three months and after significant change | Every three months and after significant change | Set separately in 11.4.2 to 11.4.7 |

Penetration testing sits under 11.4, and the v3.2.1 numbering that placed it at 11.3 is no longer current.

The external scan has a named performer. Requirement 11.3.2 says it is run "By a PCI SSC Approved Scanning Vendor (ASV)." A clean ASV report therefore doesn't meet 11.4, because a scan finds known weaknesses and a test goes further.

[Poliwriter's guide](https://poliwriter.com/guides/pci-dss-penetration-testing-requirements) describes the difference this way: "Penetration testing goes beyond automated vulnerability scanning by simulating real-world attacks to validate whether identified vulnerabilities can actually be exploited." In the other direction, a penetration test report doesn't replace the quarterly scans.

The internal scan checks the systems inside your cardholder data environment for known weaknesses. The external ASV scan checks your internet-facing systems, where the standard requires an Approved Scanning Vendor.

The [PCI DSS framework page](https://poliwriter.com/guides/pci-dss-penetration-testing-requirements) carries the full checklist for all three.

## Who can run the PCI penetration test, and what must you keep?

A qualified internal resource or a qualified external third party can run your PCI penetration test, and you must keep the evidence of the test, the fixes and the retest.

1. Your own engineers can qualify. The wording allows an internal resource, but it must be qualified and independent. Your QSA or assessor decides whether a given team meets that bar, so ask before you assign the work.
2. Apply the independence test to each tester. A safe reading is that the person testing a system shouldn't be the person who built or administers it, and shouldn't report to the owner of the result. Confirm the reading with your assessor.
3. Outside testers needn't be a QSA or an ASV. A penetration testing firm is the usual outside category of help.

The remaining steps cover the evidence you keep.

4. Keep the scope statement and segmentation coverage. Record which systems and network segments were in scope, and which tests covered the segmentation controls that reduce scope.
5. Keep the methodology. File the documented approach the tester followed, so the assessor can match it to what 11.4.1 asks for.
6. Keep the results and the remediation record. Requirement 11.4.1 carries its own retention period for penetration test results and remediation results. Read it in the requirement text and set your retention schedule to that wording.

Two more records complete the file.

7. Keep the retest. The report, the fix tickets and the retest result belong in one folder.
8. Keep proof of the tester's qualification and independence. File the tester's credentials or experience summary, plus a note of who they report to and which systems they don't administer.

The PCI SSC's Information Supplement: Penetration Testing Guidance covers tester qualifications and report contents in more detail. Where it and the requirement text differ, treat the requirement text as the rule and ask your assessor about the gap.

Use a QSA for scope and edge-case decisions, such as whether a segment is in scope. For the test itself, use a penetration testing firm or a qualified internal team that your assessor has accepted. The [PCI DSS framework page](https://comply.wiki/pci-dss) has the full checklist.

## How do you plan PCI DSS penetration testing frequency around the ROC or SAQ date?

You schedule PCI DSS penetration testing by starting at the date the ROC or SAQ must be signed and working backward through each stage, using the durations your tester and assessor give you. Write the stages in this order, last to first:

1. Fix the sign date. Take the earlier of the signing date and the date the deal needs the result. Every other stage sits before it.
2. Reserve assessor review. Ask your QSA, or whoever reviews your SAQ, how long they need with the report, the fixes and the retest evidence.

The next two stages protect the review window.

3. Finish the retest before review begins. A retest that runs into the review window is the usual cause of a missed date.
4. Size the remediation window. Base it on your release cadence and the number of findings you expect, then ask the tester for their view.

The next stages cover the test itself.

5. Place the test window. Allow for the testing itself and for the written report.
6. Book the tester. Ask each firm for its booking lead time and place the request before the test window.
7. Settle scope first. Agree the systems, segmentation and recent changes with your QSA before you ask for quotes.

Fill in each duration yourself. Leave slack in your PCI DSS penetration testing frequency plan, because a test that slips past the maximum interval is a finding.

[Penetrify notes](https://www.penetrify.cloud/en/blog/pci-dss-penetration-testing-frequency-how-often-do-you-really-need-to-test-pci-dss-penetration-testing-frequency) that the Council has left the phrase "after any significant change" undefined, so ask your QSA whether a post-change test restarts your interval.

SOC 2 auditors and security questionnaires also ask for penetration test evidence, and the [SOC 2 page](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) and the [HIPAA page](https://comply.wiki/hipaa) set out how each treats testing. The PCI test is the contractual one only where Requirement 11.4 is in your assessment. Everywhere else a customer is simply asking.

Scope the test to the PCI methodology, then ask each customer and assessor in writing which report or summary they will accept. The [crosswalk](https://comply.wiki/crosswalk) maps the vulnerability and penetration testing controls these frameworks share to the clause each one cites.

## Frequently asked questions

### Do I need a PCI penetration test if I use a hosted payment page or redirect?
It depends on whether your SAQ or ROC includes Requirement 11.4, which covers [all ROCs, SAQ D](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) and parts of some shorter SAQs. Check the Requirement 11 section of your SAQ, then ask your acquirer or QSA. The [PCI DSS checklist](https://comply.wiki/pci-dss) shows where 11.4 sits.

### Can my own engineers run the PCI penetration test?
Only if they're qualified and organisationally independent of the systems being tested, as Requirement 11.4.1 sets out. Your assessor decides whether a given engineer or team meets that bar.

### Does a vulnerability scan replace a penetration test?
A scan can't replace a penetration test. Scans fall under 11.3.1 (internal) and 11.3.2 (external ASV), and [penetration tests fall under 11.4](https://poliwriter.com/guides/pci-dss-penetration-testing-requirements), which checks whether vulnerabilities can actually be exploited.

### Does my SOC 2 or customer-requested pen test count for PCI DSS?
It counts only if its scope, methodology and tester independence meet Requirement 11.4.1. Confirm that with your QSA before you rely on the report, ideally before the test starts.

### What happens if the test finds exploitable vulnerabilities?
Requirement 11.4.4 requires you to correct them and repeat the test to verify the fixes. Keep the original results, the remediation records and the retest report for your assessor.

## What to do about PCI DSS penetration testing frequency this week and this quarter

PCI DSS penetration testing frequency only becomes a calendar problem once you know Requirement 11.4 binds you, so work in this order.

**This week:** Ask your acquirer or QSA whether 11.4 is in your SAQ or ROC, and whether they treat you as a service provider. Ask in writing and keep the answer.

**This month:** Write the significant change triggers into your release process, and send your QSA the edge cases before each change ships.

**This quarter:** Book the tester, set the schedule backward from the signing date, and plan the retest before the report is due.

**Ongoing:** Keep the report, the remediation records and the retest evidence together in one folder per test.

A checklist makes your assessor's review faster, but it doesn't replace the assessor.

## Sources

[PCI Penetration Testing: PCI DSS Requirements & Scope](https://deepstrike.io/blog/pci-dss-penetration-testing-2025-guide) · [PCI DSS Penetration Testing Frequency: How Often Do You…](https://www.penetrify.cloud/en/blog/pci-dss-penetration-testing-frequency-how-often-do-you-really-need-to-test-pci-dss-penetration-testing-frequency) · [PCI DSS Penetration Testing Requirements: Scope, Frequency…](https://iterasec.com/blog/pci-dss-penetration-testing-requirements/) · [PCI DSS Penetration Testing Requirements: Scope, Frequency…](https://poliwriter.com/guides/pci-dss-penetration-testing-requirements) · [Information Supplement: Guidance for PCI DSS Scoping and…](https://listings.pcisecuritystandards.org/documents/Guidance-PCI-DSS-Scoping-and-Segmentation_v1.pdf)
