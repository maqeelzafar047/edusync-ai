import { Router, type IRouter } from "express";
import healthRouter from "./health";
import kitsRouter from "./kits";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(kitsRouter);
router.use(statsRouter);

export default router;
