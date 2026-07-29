// Redis/BullMQ integration point.
// Set REDIS_URL in production and replace this adapter with BullMQ Queue/Worker.
function queueConfig(){return {connection:process.env.REDIS_URL||'redis://localhost:6379'};}
module.exports={queueConfig};
