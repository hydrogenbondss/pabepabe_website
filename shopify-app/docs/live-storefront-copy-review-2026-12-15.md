# PabePabe live Shopify storefront — copy and content corrections
**Prepared:** 15 December 2026  
**Scope:** Public-facing English copy and product information only. These are reviewed copy proposals for Shopify Admin; none of the live theme, product or policy content has been edited.

## 1. Fix now: KNOB mini preorder date

The live product page currently says:

> Preordering, delivery date 7th of December, 2026

That date is in the past. First confirm from Shopify orders and fulfilment records whether the preorder batch shipped. Do not invent a new date.

Use one of these only after the actual status is confirmed:

**If the batch has shipped / stock is ready**

> Available for dispatch. Orders are prepared within [confirmed processing range].

**If the item is still on preorder**

> Pre-order. Estimated dispatch: [confirmed date or date range]. We will email you if the estimate changes.

**If this product is no longer open for preorder**

Remove the preorder line and show the actual variant availability. Do not leave an expired delivery promise on the page.

## 2. Fix now: homepage and product-page price mismatch

The homepage currently lists **KNOB bag SMALL at HK$1,980**, while its product page currently displays **HK$2,420**. Check the Shopify product and variant prices, decide which price is correct, and ensure the homepage card pulls the live Shopify price rather than maintaining a separately typed amount.

Do not change the price until the owner confirms the intended retail price. The product page also explains that the current version uses magnetic closure while the displayed product imagery shows the previous knob-lock version. Update the gallery to show the current version, or clearly distinguish the old image from the current magnetic-closure product.

## 3. About Us — suggested English edit

The existing English paragraph contains punctuation and grammar problems. This revision preserves the meaning and the phrase “ridiculous aesthetic” from the Chinese and English source text:

> PabePabe is an art accessories brand founded in 2018. Drawing inspiration from everyday life and familiar objects, we bring together ready-made elements and a distinctive visual language to create our designs. We see our leather pieces as a medium for engaging with the world—objects that carry meaning beyond function and express what we call our “ridiculous aesthetic”.

Keep the existing Chinese paragraph unless the brand owner requests a separate Chinese edit. Review both languages together before publishing.

## 4. Newsletter — suggested replacement

Replace:

> Want to get closely to our Promotions, new products and sales? Directly to your inbox :D

With:

> An occasional note from PabePabe: new pieces, restocks and selected offers, delivered to your inbox.

Keep the current email opt-in control and make sure the confirmation message and unsubscribe path match the actual email platform.

## 5. Shipping policy — structure to complete with real operating data

The current policy mainly asks customers to enter their address in English and provide an email address, then explains that import taxes may be collected by customs. It does not set out processing or delivery estimates.

Suggested replacement structure (the bracketed fields must be confirmed by the business before publishing):

### Order preparation
> In-stock orders are prepared for dispatch within **[X–Y business days]**. Orders containing pre-order or made-to-order pieces follow the estimate shown on the relevant product page.

### Pre-orders and made-to-order pieces
> The current estimated dispatch date or production lead time is shown on each product page before checkout. If an estimate changes after an order is placed, we will contact the customer by email.

### Delivery
> After dispatch, estimated delivery is **[X–Y business days within Hong Kong]** and **[X–Y business days for international destinations]**. Delivery times vary by destination and courier and may be affected by customs processing.

### Shipping charges and tracking
> Shipping charges are calculated at checkout. When tracking is available, the tracking details will be sent to the email address provided at checkout.

### Customs and import charges
> Product prices do not include import duties, local taxes or customs charges that may be collected by the destination country. These charges are the responsibility of the recipient.

### Help with an order
> For questions about an existing order or a delayed delivery, contact **info@pabepabeofficial.com** and include your order number.

Do not publish the estimates or tracking statement until the business confirms the courier, operational workflow, coverage and actual fulfilment ranges. Check that this policy is consistent with the terms and refund policy.

## 6. Store opening hours — reconcile the two live pages

The homepage lists Tuesday–Sunday, 14:00–19:00. The contact page lists Tuesday–Friday, 13:00–19:00 and weekends, 12:00–20:00 (Monday closed). Confirm the current official hours with the store team and use the same data on both pages, Google Maps and social profiles.

## 7. Photo try-on privacy notice — required before enabling the Shopify block

The new block sends the shopper's compressed photo to PabePabe's backend only after a separate consent checkbox and Generate photo action. The backend forwards the person's photo as base64 and the selected product's Shopify CDN image URL to FASHN Try-On Max. The result is returned as base64 and held in the open browser dialog only; closing the dialog clears the page state.

Suggested addition to the Shopify privacy policy:

> **Photo try-on.** If you choose to use our optional photo try-on feature, your browser camera is accessed only after you select “Take a photo”, or you may upload an image instead. Your selected photo is sent to our photo-generation service only after you confirm the on-screen consent and choose “Generate photo”. The image is processed by PabePabe and FASHN AI to create a visual product preview. PabePabe does not save the photo to your customer account, Shopify files, order notes or marketing database. The generated image is displayed in the open try-on session and is cleared when you close the try-on window.
>
> FASHN's API records request metadata such as the model, parameters, status and error information. FASHN states that base64 input images are used for processing and the temporary processing copy is deleted when the request finishes, with a one-day automatic cleanup backstop. When base64 output is requested, generated images are available through the status endpoint for 60 minutes. FASHN states it does not use customer content to train models unless the customer separately opts in. Further details are available in FASHN's data-retention policy: https://docs.fashn.ai/api-overview/data-retention-privacy.

Confirm this wording against the final service configuration and FASHN's terms before publishing. Also add the visual-result disclaimer:

> Photo try-on creates an AI-generated visual preview. It may not reproduce the product's exact shape, colour, material, hardware, strap position or scale. It is not a measurement, fit guarantee or substitute for the original product photographs and specifications.

## 8. First live-store pilot product

The previous React preview used the internal “Flute Boston” model, but the current public Shopify catalogue does not list a Flute Boston product. The live catalogue does list **Flute SOFT bag**. Its product page already provides dimensions (34 × 15.5 × 13 cm), a 25 cm handle and leather information, and the page contains a product gallery.

Use Flute SOFT bag as the first test candidate only after checking each Shopify variant has a matching variant-specific product image. Do not use a lifestyle image or silently reuse another colour's photo. Confirm the strap/drop details before presenting any fit-related language. Keep the feature labelled as a visual preview, not a true scale/fit system.

## 9. Contact form

The About Us form asks for name, email, phone number and message. Confirm whether a phone number is genuinely needed for enquiries. If it is not needed for the normal enquiry flow, make it optional or remove it and update the privacy policy accordingly.
