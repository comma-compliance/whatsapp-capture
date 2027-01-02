# largely borrowed from https://github.com/pedroslopez/whatsapp-web.js/issues/2542
FROM node:22.24.0-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS node_runtime
FROM zenika/alpine-chrome:with-puppeteer@sha256:ee10e24217aa27443e6b58da628f3b09ea9b814459915b8b62fe15a555f9692a AS base

# Set the working directory inside the container
WORKDIR /usr/src/app

USER root 
COPY --from=node_runtime /usr/local/bin/node /usr/bin/node
RUN mkdir -p /data /data/session

USER chrome

# Copy package.json and install dependencies
COPY --chown=chrome:chrome package*.json ./
RUN npm ci --omit=dev

# Test stage
# FROM base as test
# RUN npm install --only=dev
# CMD ["npm", "test"]

# Run the Sentry wizard to set up source maps
RUN if [ -n "$SENTRY_ENV" ]; then npx @sentry/wizard@latest -i sourcemaps --saas; fi

# Copy the source code
COPY ./src ./

# Expose the necessary port
EXPOSE ${PORT:-3000}

USER root
RUN chown -R chrome:chrome /data
USER chrome

# Start the application
CMD ["node", "--expose-gc", "index.js"]
