import * as tls from "node:tls";

type SystemCaRuntime = typeof tls & {
  getCACertificates(type: "system"): string[];
  setDefaultCACertificates(certificates: string[]): void;
};

const systemCaRuntime = tls as SystemCaRuntime;

systemCaRuntime.setDefaultCACertificates(
  systemCaRuntime.getCACertificates("system"),
);
