# Install Afterlight

## Versioned archive

Download the [Afterlight Book Flip archive](https://brajesh31-dev.github.io/afterlight-book-flip/packages/afterlight-book-flip-1.0.0.tgz). From the directory containing it, use:

```sh
npm i ./afterlight-book-flip-1.0.0.tgz
```

Match it against the [published SHA-256 manifest](https://brajesh31-dev.github.io/afterlight-book-flip/packages/SHA256SUMS) if you need to confirm the bytes. The archive installs only the image reader and does not have runtime dependencies.

## Browser modules

Copy the complete book-flip directory, including its adjacent stylesheet and engine. Import its main module to register the custom element, then set the element's pages property. For the JavaScript properties and events, see [the component guide](../book-flip/README.md).

The site uses a separate PDF adapter. If you need native PDF input, follow [local development](../README.md#local-development) to stage PDF.js and its worker; a worker is not required for the component when your pages are images.

The named individual and umbrella package commands belong to the later collection release. The current archive does not require authentication, a scoped npm registry setup, or public npm publication.
