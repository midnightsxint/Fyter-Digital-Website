FROM node:24-bookworm-slim
COPY --chmod=0550 --chown=0:1000 pilot/*.mjs pilot/*.json pilot/*.css pilot/*.pdf pilot/sample.txt deployment/health.mjs /opt/alder/
USER 1000:1000
ENV ALDER_HOME=/data ALDER_TLS_CERT=/run/secrets/tls.crt
HEALTHCHECK --interval=45s --timeout=8s --retries=3 CMD ["node","/opt/alder/health.mjs"]
CMD ["node","--input-type=module","-e","import {existsSync} from 'node:fs'; if(!existsSync('/data/town.sqlite')||!process.env.ALDER_TLS_CERT)throw Error('Offline provisioning and TLS required'); process.env.ALDER_TLS_KEY='/run/secrets/tls.key'; await import('/opt/alder/start.mjs')"]
