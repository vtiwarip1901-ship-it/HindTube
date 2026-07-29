// Queue adapter skeleton.
// Replace the in-memory array with Redis/BullMQ, RabbitMQ, or another durable queue.
const jobs=[];
function enqueue(job){jobs.push({...job,created_at:new Date().toISOString()});return job.id}
function next(){return jobs.shift()||null}
module.exports={enqueue,next,jobs};
