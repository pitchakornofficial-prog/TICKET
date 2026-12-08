import type { Metadata } from 'next';
import Link from 'next/link';
import { TicketIcon } from '@/components/ticket-icon';
import styles from './maintenance.module.css';

export const metadata: Metadata = {
  title: 'ปิดปรับปรุงระบบชั่วคราว | TICKET',
  description: 'TICKET กำลังตรวจสอบระบบชำระเงินสำหรับการซื้อบัตรคอนเสิร์ต',
  robots: { index: false, follow: true },
};

export default function MaintenancePage() {
  return (
    <main className={styles.page} aria-labelledby="maintenance-title">
      <div className={styles.content}>
        <div className={styles.brand}>
          <TicketIcon />
          <span>TICKET</span>
        </div>

        <h1 id="maintenance-title" className={styles.title}>
          ปิดปรับปรุงระบบชั่วคราว
        </h1>
        <p className={styles.description}>
          เรากำลังตรวจสอบระบบชำระเงินสำหรับการซื้อบัตรคอนเสิร์ต
          ขออภัยในความไม่สะดวก กรุณากลับมาใหม่ภายหลัง
        </p>

        <section className={styles.help} aria-labelledby="maintenance-help">
          <h2 id="maintenance-help">ชำระเงินแล้วแต่ยังไม่ได้รับบัตร?</h2>
          <p>
            หากบัญชีถูกหักเงินแล้ว กรุณาเก็บสลิปไว้และติดต่อทีมงานพร้อมเลขคำสั่งซื้อ
            ระหว่างตรวจสอบ กรุณารอก่อนชำระซ้ำ
          </p>
          <div className={styles.actions}>
            <Link href="/my-tickets" className="primary-button button-link">
              ค้นหาบัตรของฉัน
            </Link>
            <Link href="/contact" className="secondary-button button-link">
              ติดต่อทีมงาน
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
