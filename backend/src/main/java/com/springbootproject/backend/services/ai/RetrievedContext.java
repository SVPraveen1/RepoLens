package com.springbootproject.backend.services.ai;

import java.util.List;

import com.springbootproject.backend.dto.CitationDto;

 
public record RetrievedContext(
    List<CitationDto> citations,
    String contextText
) {
    
}
