// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const nockNoMatchLogger = (data: any) => {
    const req = data.options || data;
    const body = data.requestBodyBuffers
        ? data.requestBodyBuffers[0].toString()
        : undefined;
    // eslint-disable-next-line no-console
    console.error(`--------------------------
No match for request:
\`\`\`
nock('${req.proto || ''}://${req.host || ''}')\n\t.${req.method.toLowerCase()}('${req.path || ''}'${
        body ? `, ${body}` : ''
    })\n\t.reply(200, {});
\`\`\`
--------------------------`);
};
