import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasaDolarRouter from "./tasa-dolar";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tasaDolarRouter);

export default router;
