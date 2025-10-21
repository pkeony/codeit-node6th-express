import express from 'express';
import mongoose from 'mongoose';
import tasks from './seedData.js';
import { DATABASE_URL } from './constants.js';
import Task from './task.js';
import cors from 'cors';
const app = express();

app.use(cors());

app.use(express.json());

await mongoose.connect(DATABASE_URL);

app.post('/tasks', async (req, res) => {
  const newTask = await Task.create(req.body);
  res.status(201).send(newTask);
});

//라우트 : 서버에서 특별한 경로
app.get('/tasks', async (req, res) => {
  /** 쿼리 파라미터
   *  - sort: 'oldest'인 경우 오래된 태스크 기준, 나머지 경우 새로운 태스크 기준
   *  - count: 태스크 개수
   */

  //express sort라는 쿼리파라미터 보내면 자동으로 넣어준다.
  const sort = req.query.sort;
  const count = Number(req.query.count) || 0; //넘어온게 형변환이 안되서NaN이면 0을 넣어준다

  const sortOption = sort === 'oldest' ? ['createdAt', 'asc'] : ['createdAt', 'desc'];
  if (count === 0) {
    return res.json([]);
  }
  const tasks = await Task.find().limit(count).sort([sortOption]);
  res.send(tasks);
});

app.get('/tasks/:id', async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (task) {
    res.send(task);
  } else {
    res.status(404).send({ message: 'Cannot find given id.' });
  }
});

app.patch('/tasks/:id', async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (task) {
    const { body } = req;
    Object.keys(body).forEach((key) => {
      task[key] = body[key];
    });
    await task.save();
    res.send(task);
  } else {
    res.status(404).send({ message: '해당 id를 찾을 수 없습니다.' });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (task) {
    res.sendStatus(200);
  } else {
    res.status(404).send({ message: '해당 id를 찾을 수 없습니다.' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Server Started'));
