from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class WeatherProviderBase(ABC):
    @abstractmethod
    async def search_locations(self, query: str, count: int = 10) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    async def get_forecast(self, latitude: float, longitude: float, timezone: str = "auto") -> Dict[str, Any]:
        pass

    @abstractmethod
    async def get_air_quality(self, latitude: float, longitude: float) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    async def get_historical(self, latitude: float, longitude: float, start_date: str, end_date: str, timezone: str = "auto") -> Dict[str, Any]:
        pass
