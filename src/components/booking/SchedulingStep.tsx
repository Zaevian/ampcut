import { AnimatePresence, motion } from 'framer-motion'
import { useBooking } from '../../booking/context.tsx'
import { TIME_SLOTS } from '../../booking/constants.ts'
import CalendarPicker from './CalendarPicker.tsx'
import FlowNav from './FlowNav.tsx'
import TimeSlotPicker from './TimeSlotPicker.tsx'
import { fadeUp } from './motion.ts'

const getToday = () => new Date().toISOString().split('T')[0] ?? ''

export default function SchedulingStep() {
  const { state, dispatch, nextStep, prevStep } = useBooking()
  const scheduling = state.booking.scheduling
  const primaryReady = Boolean(scheduling.primaryDate && scheduling.primaryTime)
  const canContinue =
    primaryReady &&
    (!state.showBackupFields ||
      (Boolean(scheduling.backupDate) && Boolean(scheduling.backupTime)))

  return (
    <div className="space-y-7">
      <motion.header {...fadeUp} transition={{ duration: 0.5 }}>
        <h2 className="display text-[clamp(2rem,5vw,2.8rem)]">Pick date & time</h2>
        <p className="lead mt-2">When do you want AmpCut in the room?</p>
      </motion.header>

      <motion.div
        {...fadeUp}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="space-y-5 rounded-2xl border border-line bg-bg p-5"
      >
        <p className="kicker mb-0 text-muted">Primary date & time</p>
        <div className="grid gap-5 md:grid-cols-2">
          <CalendarPicker
            id="primary-date"
            label="Date"
            value={scheduling.primaryDate}
            min={getToday()}
            onChange={(value) =>
              dispatch({ type: 'UPDATE_SCHEDULING', payload: { primaryDate: value } })
            }
          />
          <TimeSlotPicker
            slots={TIME_SLOTS}
            selected={scheduling.primaryTime}
            onSelect={(slot) =>
              dispatch({ type: 'UPDATE_SCHEDULING', payload: { primaryTime: slot } })
            }
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {primaryReady && !state.backupQuestionAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="rounded-2xl border border-orange/25 bg-orange/10 p-5"
          >
            <p className="font-display text-[1.15rem] font-bold uppercase tracking-[0.04em] text-ink">
              Want a backup date & time?
            </p>
            <p className="mt-1 text-[15px] text-muted">In case the night moves.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => dispatch({ type: 'ANSWER_BACKUP_QUESTION', payload: true })}
                className="btn btn-fill"
              >
                Yes, add backup
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'ANSWER_BACKUP_QUESTION', payload: false })
                  nextStep()
                }}
                className="btn btn-line"
              >
                No, continue
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state.showBackupFields && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-5 rounded-2xl border border-line bg-bg p-5">
              <p className="kicker mb-0 text-muted">Backup date & time</p>
              <div className="grid gap-5 md:grid-cols-2">
                <CalendarPicker
                  id="backup-date"
                  label="Date"
                  value={scheduling.backupDate}
                  min={getToday()}
                  onChange={(value) =>
                    dispatch({ type: 'UPDATE_SCHEDULING', payload: { backupDate: value } })
                  }
                />
                <TimeSlotPicker
                  slots={TIME_SLOTS}
                  selected={scheduling.backupTime}
                  onSelect={(slot) =>
                    dispatch({ type: 'UPDATE_SCHEDULING', payload: { backupTime: slot } })
                  }
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FlowNav
        onBack={prevStep}
        onNext={nextStep}
        disabled={!canContinue}
        hideNext={!state.backupQuestionAnswered && primaryReady}
      />
    </div>
  )
}
