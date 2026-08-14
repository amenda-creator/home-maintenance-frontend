import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { setSelectedHouseholdId } from '../features/app/appSlice';

export function useHouseholdContext() {
  const dispatch = useDispatch();
  const selectedHouseholdId = useSelector((s: RootState) => s.app.selectedHouseholdId);

  const setHouseholdId = (id: number | null) => {
    dispatch(setSelectedHouseholdId(id));
  };

  return { selectedHouseholdId, setHouseholdId };
}
