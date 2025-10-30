import { defineEventHandler, readBody, setCookie, createError } from 'h3';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const token = body.token;
    const tokenName = body.tokenName

    if (!token || typeof token !== 'string') {
      // 使用 Nuxt/Nitro 推荐的错误处理方式
      throw createError({ 
        statusCode: 400, 
        statusMessage: 'Token is required in the request body and must be a string.' 
      });
    }

    const cookieName = tokenName; // 您可以根据需要更改cookie名称
    const domain = '.oppein.com';
    // const sevenDaysInSeconds = 7 * 24 * 60 * 60; // 7 days

    setCookie(event, cookieName, token, {
      domain: domain,
      path: '/',
      secure: process.env.NODE_ENV === 'production', // 仅在HTTPS下发送cookie (Nuxt/Nitro 会处理 process.env)
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : undefined,
    });

    // 返回成功响应
    return { success: true, message: 'Cookie set successfully.' };

  } catch (error: any) {
    // Nitro 会自动记录错误到控制台，但如果您想添加特定日志，可以在这里加
    console.error(`[API Error: ${event.node.req.url}] Failed to set cookie:`, error.message);

    // 如果错误已经是 h3 的 H3Error (例如由 createError 创建的)，则直接抛出，让Nitro处理响应
    if (error.output && error.output.statusCode) {
      throw error;
    }

    // 对于其他类型的错误，创建一个标准的服务器错误响应
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error: Failed to set cookie due to an unexpected issue.',
    });
  }
});
